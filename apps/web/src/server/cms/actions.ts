'use server';

import { deleteContactMessage, markContactMessage } from '@portfolio/db';
import { updateTag } from 'next/cache';
import { z } from 'zod';
import { sectionKeys } from '@/cms/sections';
import { currentAdmin } from '../auth/dal';
import { CONTENT_TAG } from '../content';
import { getDatabase } from '../database';
import { MissingEntry, registry } from './registry';

export type CmsResult =
  { status: 'ok'; id?: string } | { status: 'unauthorized' | 'invalid' | 'inUse' | 'failed' };

const section = z.enum(sectionKeys);
const entryId = z.string().min(1).max(100);
const direction = z.enum(['up', 'down']);
const messageId = z.uuid();

// Every action goes through here: nothing runs without the admin, and the arguments of an action
// come from the browser, so they are checked like any other input.
const asAdmin = async (work: () => Promise<CmsResult>): Promise<CmsResult> => {
  if (!(await currentAdmin())) return { status: 'unauthorized' };
  try {
    return await work();
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof MissingEntry) return { status: 'invalid' };
    console.error(error);
    return { status: 'failed' };
  }
};

// The public pages are built from the content, so they are refreshed after each change.
const changed = (id?: string): CmsResult => {
  updateTag(CONTENT_TAG);
  return { status: 'ok', ...(id !== undefined && { id }) };
};

export const saveEntry = async (key: string, id: string | null, input: unknown) =>
  asAdmin(async () => {
    const target = id === null ? null : entryId.parse(id);
    return changed(await registry[section.parse(key)].save(getDatabase(), target, input));
  });

export const removeEntry = async (key: string, id: string) =>
  asAdmin(async () => {
    const { remove } = registry[section.parse(key)];
    if (!remove) return { status: 'invalid' };
    return (await remove(getDatabase(), entryId.parse(id))) ? changed() : { status: 'inUse' };
  });

export const moveEntry = async (key: string, id: string, to: string) =>
  asAdmin(async () => {
    const { move } = registry[section.parse(key)];
    if (!move) return { status: 'invalid' };
    await move(getDatabase(), entryId.parse(id), direction.parse(to));
    return changed();
  });

export const showEntry = async (key: string, id: string, visible: boolean) =>
  asAdmin(async () => {
    const { show } = registry[section.parse(key)];
    if (!show) return { status: 'invalid' };
    await show(getDatabase(), entryId.parse(id), z.boolean().parse(visible));
    return changed();
  });

// Messages are not part of the public pages: nothing to refresh there.
export const markMessage = async (id: string, read: boolean) =>
  asAdmin(async () => {
    await markContactMessage(getDatabase(), messageId.parse(id), z.boolean().parse(read));
    return { status: 'ok' };
  });

export const removeMessage = async (id: string) =>
  asAdmin(async () => {
    await deleteContactMessage(getDatabase(), messageId.parse(id));
    return { status: 'ok' };
  });
