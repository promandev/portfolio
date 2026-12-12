import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import * as actions from './actions';

const mocks = vi.hoisted(() => ({
  currentAdmin: vi.fn(),
  updateTag: vi.fn(),
  save: vi.fn(),
  remove: vi.fn(),
  move: vi.fn(),
  show: vi.fn(),
  markContactMessage: vi.fn(),
  deleteContactMessage: vi.fn(),
}));

vi.mock('../auth/dal', () => ({ currentAdmin: mocks.currentAdmin }));
vi.mock('../database', () => ({ getDatabase: () => 'database' }));
vi.mock('../content', () => ({ CONTENT_TAG: 'content' }));
vi.mock('next/cache', () => ({ updateTag: mocks.updateTag }));
vi.mock('@portfolio/db', () => ({
  markContactMessage: mocks.markContactMessage,
  deleteContactMessage: mocks.deleteContactMessage,
}));
vi.mock('./registry', () => {
  const entry = { save: mocks.save, remove: mocks.remove, move: mocks.move, show: mocks.show };
  return {
    MissingEntry: class extends Error {},
    registry: { projects: entry, profile: { save: mocks.save } },
  };
});

const messageId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const work = [
  mocks.save,
  mocks.remove,
  mocks.move,
  mocks.show,
  mocks.markContactMessage,
  mocks.deleteContactMessage,
  mocks.updateTag,
];

// One valid call of each action, so that a new one without its guard shows up here.
const calls: Record<keyof typeof actions, () => Promise<unknown>> = {
  saveEntry: () => actions.saveEntry('projects', 'one', {}),
  removeEntry: () => actions.removeEntry('projects', 'one'),
  moveEntry: () => actions.moveEntry('projects', 'one', 'up'),
  showEntry: () => actions.showEntry('projects', 'one', false),
  markMessage: () => actions.markMessage(messageId, true),
  removeMessage: () => actions.removeMessage(messageId),
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.currentAdmin.mockResolvedValue({ email: 'admin@portfolio.test' });
  mocks.save.mockResolvedValue('one');
  mocks.remove.mockResolvedValue(true);
});

describe('the actions of the panel', () => {
  it('are all covered here', () => {
    expect(Object.keys(calls).sort()).toEqual(Object.keys(actions).sort());
  });

  it.each(Object.entries(calls))('%s does nothing without the admin', async (_name, call) => {
    mocks.currentAdmin.mockResolvedValue(null);

    await expect(call()).resolves.toEqual({ status: 'unauthorized' });
    for (const mock of work) expect(mock).not.toHaveBeenCalled();
  });

  it.each(Object.entries(calls))('%s does its work for the admin', async (_name, call) => {
    await expect(call()).resolves.toMatchObject({ status: 'ok' });
  });

  it('refresh the public pages after a change to the content', async () => {
    await actions.saveEntry('projects', null, {});

    expect(mocks.save).toHaveBeenCalledWith('database', null, {});
    expect(mocks.updateTag).toHaveBeenCalledWith('content');
  });

  it('say the data is not valid when the schema rejects it', async () => {
    mocks.save.mockRejectedValue(new z.ZodError([]));

    await expect(actions.saveEntry('projects', 'one', {})).resolves.toEqual({ status: 'invalid' });
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });

  it('refuse arguments that no form of the panel would send', async () => {
    const invalid = [
      actions.saveEntry('users', 'one', {}),
      actions.moveEntry('projects', 'one', 'sideways'),
      actions.removeEntry('profile', '1'),
      actions.removeMessage('one'),
    ];

    for (const result of await Promise.all(invalid)) expect(result.status).toBe('invalid');
    for (const mock of work) expect(mock).not.toHaveBeenCalled();
  });

  it('keep an entry that is still in use', async () => {
    mocks.remove.mockResolvedValue(false);

    await expect(actions.removeEntry('projects', 'one')).resolves.toEqual({ status: 'inUse' });
    expect(mocks.updateTag).not.toHaveBeenCalled();
  });
});
