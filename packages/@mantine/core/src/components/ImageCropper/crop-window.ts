import { clamp } from '@mantine/hooks';
import type { ImageCropperPoint, ImageCropperSize } from './compute-crop-area';

export type CropCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface CropWindow extends ImageCropperPoint {
  width: number | null;
}

export const INITIAL_CROP_WINDOW: CropWindow = { x: 0, y: 0, width: null };

export function getCornerDirection(corner: CropCorner): ImageCropperPoint {
  return { x: corner.endsWith('left') ? -1 : 1, y: corner.startsWith('top') ? -1 : 1 };
}

function rotate(point: ImageCropperPoint, degrees: number): ImageCropperPoint {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos };
}

function distanceToEdge(position: number, direction: number, size: number) {
  if (Math.abs(direction) < 1e-10) {
    return Infinity;
  }
  return ((Math.sign(direction) * size) / 2 - position) / direction;
}

function constrainCenter(
  point: ImageCropperPoint,
  size: ImageCropperSize,
  bounds: ImageCropperSize
) {
  const maxX = Math.max(0, (bounds.width - size.width) / 2);
  const maxY = Math.max(0, (bounds.height - size.height) / 2);
  return { x: clamp(point.x, -maxX, maxX), y: clamp(point.y, -maxY, maxY) };
}

function getWidthLimit(
  anchor: ImageCropperPoint,
  direction: ImageCropperPoint,
  aspect: number,
  bounds: ImageCropperSize,
  rotation = 0
) {
  const origin = rotate(anchor, -rotation);
  return Math.min(
    ...[
      { x: direction.x, y: 0 },
      { x: 0, y: direction.y / aspect },
      { x: direction.x, y: direction.y / aspect },
    ].map((corner) => {
      const vector = rotate(corner, -rotation);
      return Math.min(
        distanceToEdge(origin.x, vector.x, bounds.width),
        distanceToEdge(origin.y, vector.y, bounds.height)
      );
    })
  );
}

interface CropWindowBounds {
  container: ImageCropperSize;
  media: ImageCropperSize;
  aspect: number;
  zoom: number;
  rotation: number;
  crop: ImageCropperPoint;
}

function getLocalTravel(
  size: ImageCropperSize,
  media: ImageCropperSize,
  zoom: number,
  rotation: number
) {
  const axis = rotate({ x: 1, y: 0 }, rotation);
  const cos = Math.abs(axis.x);
  const sin = Math.abs(axis.y);
  return {
    width: Math.max(0, media.width * zoom - size.width * cos - size.height * sin),
    height: Math.max(0, media.height * zoom - size.width * sin - size.height * cos),
  };
}

export function moveCropWindow(
  delta: ImageCropperPoint,
  center: ImageCropperPoint,
  size: ImageCropperSize,
  { container, media, zoom, rotation, crop }: CropWindowBounds
): CropWindow {
  const candidate = constrainCenter(
    { x: center.x + delta.x, y: center.y + delta.y },
    size,
    container
  );
  const local = rotate({ x: candidate.x - crop.x, y: candidate.y - crop.y }, -rotation);
  const travel = getLocalTravel(size, media, zoom, rotation);
  const target = rotate(
    {
      x: clamp(local.x, -travel.width / 2, travel.width / 2),
      y: clamp(local.y, -travel.height / 2, travel.height / 2),
    },
    rotation
  );
  const dx = target.x + crop.x - center.x;
  const dy = target.y + crop.y - center.y;
  const fraction = clamp(
    Math.min(
      distanceToEdge(center.x, dx, container.width - size.width),
      distanceToEdge(center.y, dy, container.height - size.height)
    ),
    0,
    1
  );
  return {
    x: (center.x + dx * fraction) / media.width,
    y: (center.y + dy * fraction) / media.height,
    width: size.width / media.width,
  };
}

export function resolveCropWindow(
  frame: CropWindow,
  { container, media, aspect, zoom, rotation, crop }: CropWindowBounds
) {
  const axis = rotate({ x: 1, y: 0 }, rotation);
  const cos = Math.abs(axis.x);
  const sin = Math.abs(axis.y);
  const mediaLimit = Math.min(
    media.width / (cos + sin / aspect),
    media.height / (sin + cos / aspect)
  );
  const width = Math.min(
    frame.width === null ? mediaLimit : frame.width * media.width,
    container.width,
    container.height * aspect,
    mediaLimit * zoom
  );
  const height = width / aspect;
  const center = constrainCenter(
    { x: frame.x * media.width, y: frame.y * media.height },
    { width, height },
    container
  );
  const local = rotate({ x: crop.x - center.x, y: crop.y - center.y }, -rotation);
  const travel = getLocalTravel({ width, height }, media, zoom, rotation);
  const limitX = travel.width / 2;
  const limitY = travel.height / 2;
  let restricted = crop;
  if (Math.abs(local.x) > limitX + 1e-8 || Math.abs(local.y) > limitY + 1e-8) {
    const offset = rotate(
      {
        x: clamp(local.x, -limitX, limitX),
        y: clamp(local.y, -limitY, limitY),
      },
      rotation
    );
    restricted = { x: center.x + offset.x, y: center.y + offset.y };
  }
  return { cropCenter: center, cropSize: { width, height }, crop: restricted };
}

export function resizeCropWindow(
  corner: CropCorner,
  nextWidth: number,
  center: ImageCropperPoint,
  size: ImageCropperSize,
  { container, media, aspect, zoom, rotation, crop }: CropWindowBounds
): CropWindow {
  const direction = getCornerDirection(corner);
  const anchor = {
    x: center.x - (direction.x * size.width) / 2,
    y: center.y - (direction.y * size.height) / 2,
  };
  const maxWidth = Math.min(
    getWidthLimit(anchor, direction, aspect, container),
    getWidthLimit(
      { x: anchor.x - crop.x, y: anchor.y - crop.y },
      direction,
      aspect,
      { width: media.width * zoom, height: media.height * zoom },
      rotation
    )
  );
  const width = Math.min(maxWidth, Math.max(nextWidth, 32, 32 * aspect));
  return {
    width: width / media.width,
    x: (anchor.x + (direction.x * width) / 2) / media.width,
    y: (anchor.y + (direction.y * width) / aspect / 2) / media.height,
  };
}
