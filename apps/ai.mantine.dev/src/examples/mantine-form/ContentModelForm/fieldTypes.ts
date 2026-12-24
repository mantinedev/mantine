import {
  TextTIcon,
  TextAlignLeftIcon,
  ToggleLeftIcon,
  BracketsCurlyIcon,
  ListBulletsIcon,
  ImageIcon,
  FileIcon,
  LinkIcon,
} from '@phosphor-icons/react';
import type { FieldType } from './types';

export const FIELD_TYPES: {
  type: FieldType;
  name: string;
  description: string;
  color: string;
  icon: typeof TextTIcon;
}[] = [
  {
    type: 'text',
    name: 'Text',
    description: 'A short line or a longer plain-text answer',
    color: 'blue',
    icon: TextTIcon,
  },
  {
    type: 'rich_text',
    name: 'Rich text',
    description: 'Formatted content with paragraphs and links',
    color: 'violet',
    icon: TextAlignLeftIcon,
  },
  {
    type: 'boolean',
    name: 'Boolean',
    description: 'A true or false value',
    color: 'teal',
    icon: ToggleLeftIcon,
  },
  {
    type: 'json',
    name: 'JSON',
    description: 'Structured data in JSON format',
    color: 'grape',
    icon: BracketsCurlyIcon,
  },
  {
    type: 'select',
    name: 'Select',
    description: 'Choose from a set of defined options',
    color: 'orange',
    icon: ListBulletsIcon,
  },
  {
    type: 'image',
    name: 'Image',
    description: 'A single image asset',
    color: 'cyan',
    icon: ImageIcon,
  },
  {
    type: 'file',
    name: 'File',
    description: 'A downloadable file asset',
    color: 'green',
    icon: FileIcon,
  },
  {
    type: 'reference',
    name: 'Reference',
    description: 'Link to another content model',
    color: 'red',
    icon: LinkIcon,
  },
];
