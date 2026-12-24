import { CaretRightIcon, HouseIcon } from '@phosphor-icons/react';
import { NavLink } from './NavLink';

export default { title: 'NavLink' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 320 }}>
      <NavLink
        label="Navigation link"
        description="Some description here"
        leftSection={<HouseIcon size={16} />}
        rightSection={<CaretRightIcon size={16} />}
      />
      <NavLink
        label="Navigation link with label text overflow"
        description="And with description text overflow"
        noWrap
        leftSection={<HouseIcon size={16} />}
        rightSection={<CaretRightIcon size={16} />}
      />
      <NavLink
        label="Thislabelissolongthatitoverflowsitscontainernotnice"
        description="Thislabelissolongthatitoverflowsitscontainernotnice"
        leftSection={<HouseIcon size={16} />}
        rightSection={<CaretRightIcon size={16} />}
      />
      <NavLink
        label="Navigation link"
        description="Some description here"
        leftSection={<HouseIcon size={16} />}
        rightSection={<CaretRightIcon size={16} />}
        active
      />
      <NavLink
        label="Navigation link"
        leftSection={<HouseIcon size={16} />}
        rightSection={<CaretRightIcon size={16} />}
      />
      <NavLink
        label="Navigation link"
        leftSection={<HouseIcon size={16} />}
        rightSection={<CaretRightIcon size={16} />}
        active
      />
      <NavLink
        label="Navigation link"
        leftSection={<HouseIcon size={16} />}
        color="violet"
        variant="filled"
        rightSection={<CaretRightIcon size={16} />}
        active
      />
      <NavLink
        label="Navigation link"
        leftSection={<HouseIcon size={16} />}
        color="violet"
        variant="subtle"
        rightSection={<CaretRightIcon size={16} />}
        active
      />
    </div>
  );
}
