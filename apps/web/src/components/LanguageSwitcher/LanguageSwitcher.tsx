'use client';

import { usePathname } from '@/i18n/navigation';
import { LanguageLinks } from './LanguageLinks';

export const LanguageSwitcher = () => <LanguageLinks pathname={usePathname()} />;
