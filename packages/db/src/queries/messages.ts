import type { Database } from '../client';
import { contactMessages } from '../schema';

export type NewContactMessage = Pick<
  typeof contactMessages.$inferInsert,
  'name' | 'email' | 'message' | 'locale' | 'ipHash'
>;

export const insertContactMessage = async (db: Database, message: NewContactMessage) => {
  await db.insert(contactMessages).values(message);
};
