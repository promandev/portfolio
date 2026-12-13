'use client';

import { useParams } from 'next/navigation';
import { usePathname } from '@/i18n/navigation';
import { LanguageLinks } from './LanguageLinks';

export const LanguageSwitcher = () => (
  <LanguageLinks pathname={usePathname()} params={useParams()} />
);
