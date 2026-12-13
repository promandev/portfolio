import 'server-only';
import type { Locale } from '@portfolio/i18n';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cvEnv } from '../env';
import { openSealedFile } from './sealed';

// next.config.ts adds this folder to the files of the route that reads it.
const folder = path.join(process.cwd(), 'src/server/cv/sealed');

export const cvFileName: Record<Locale, string> = {
  es: 'Pablo_Román_CV_2026_ES.pdf',
  en: 'Pablo_Román_CV_2026_EN.pdf',
};

export const readCv = async (locale: Locale) => {
  const key = Buffer.from(cvEnv().CV_KEY, 'base64');
  const sealed = await readFile(path.join(folder, `cv-${locale}.bin`));
  return openSealedFile(sealed, key);
};
