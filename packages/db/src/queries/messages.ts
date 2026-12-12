import { count, desc, eq, isNull } from 'drizzle-orm';
import type { Database } from '../client';
import { contactMessages } from '../schema';

export type NewContactMessage = Pick<
  typeof contactMessages.$inferInsert,
  'name' | 'email' | 'message' | 'locale' | 'ipHash'
>;

export const insertContactMessage = async (db: Database, message: NewContactMessage) => {
  await db.insert(contactMessages).values(message);
};

// The inbox of the panel, newest first. The hash of the address stays in the database.
export const listContactMessages = (db: Database) =>
  db
    .select({
      id: contactMessages.id,
      name: contactMessages.name,
      email: contactMessages.email,
      message: contactMessages.message,
      locale: contactMessages.locale,
      createdAt: contactMessages.createdAt,
      readAt: contactMessages.readAt,
    })
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt))
    .limit(200);

export const countUnreadMessages = async (db: Database) => {
  const [row] = await db
    .select({ unread: count() })
    .from(contactMessages)
    .where(isNull(contactMessages.readAt));
  return row?.unread ?? 0;
};

export const markContactMessage = async (db: Database, id: string, read: boolean) => {
  await db
    .update(contactMessages)
    .set({ readAt: read ? new Date() : null })
    .where(eq(contactMessages.id, id));
};

export const deleteContactMessage = async (db: Database, id: string) => {
  await db.delete(contactMessages).where(eq(contactMessages.id, id));
};
