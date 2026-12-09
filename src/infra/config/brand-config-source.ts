import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';

export interface BrandConfigSource {
  readAll(): Promise<unknown[]>;
}

export function createBrandConfigSource(directory: string): BrandConfigSource {
  return {
    async readAll() {
      const files = (await readdir(directory))
        .filter((file) => file.endsWith('.yaml'))
        .sort((left, right) => left.localeCompare(right));

      const brands: unknown[] = [];
      for (const file of files) {
        const content = await readFile(join(directory, file), 'utf8');
        brands.push(parse(content));
      }
      return brands;
    },
  };
}
