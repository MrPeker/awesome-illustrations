import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT_DIR = join(import.meta.dirname, '..');
const RESOURCES_DIR = join(ROOT_DIR, 'src/data/resources');

export interface ResourceFile {
  file: string;
  content: string;
  name: string;
  slug: string;
  url: string;
  pitch: string;
  status: string;
  priceModel: string;
}

export function readField(content: string, field: string): string {
  const value = content.match(new RegExp(`^${field}:\\s*(.+)$`, 'm'))?.[1].trim() ?? '';
  return value.replace(/^(["'])(.*)\1$/, '$2');
}

export function readList(content: string, field: string): string[] {
  const block = content.match(new RegExp(`^${field}:\\n((?: +- .+\\n?)+)`, 'm'))?.[1] ?? '';
  return [...block.matchAll(/- (.+)/g)].map((match) => match[1].trim());
}

export function readResourceFiles(): ResourceFile[] {
  return readdirSync(RESOURCES_DIR)
    .filter((file) => file.endsWith('.yaml'))
    .map((file) => {
      const content = readFileSync(join(RESOURCES_DIR, file), 'utf-8');
      return {
        file,
        content,
        name: readField(content, 'name'),
        slug: readField(content, 'slug'),
        url: readField(content, 'url'),
        pitch: readField(content, 'pitch'),
        status: readField(content, 'status'),
        priceModel: readField(content, 'priceModel'),
      };
    });
}

export const readActiveResources = () => readResourceFiles().filter(({ status }) => status === 'active');
