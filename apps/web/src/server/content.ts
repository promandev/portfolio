import 'server-only';
import { loadSiteContent } from '@portfolio/db';
import { cacheLife, cacheTag } from 'next/cache';
import { getDatabase } from './database';

export const CONTENT_TAG = 'content';

// Prerendered with the page; the CMS refreshes it by tag.
export const getSiteContent = async () => {
  'use cache';
  cacheTag(CONTENT_TAG);
  cacheLife('days');
  return loadSiteContent(getDatabase());
};
