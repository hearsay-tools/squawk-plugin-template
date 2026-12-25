import { afterEach, beforeEach, expect, it } from 'vitest';
import setup from 'plugin/index.js';
import { MAX_NOTES, NOTE_MAX_LENGTH } from 'plugin/constants.js';
import { createPluginTestHost } from '@hearsay-tools/squawk/plugin/test';

let host: Awaited<ReturnType<typeof createPluginTestHost>>;
let path: string;
beforeEach(async () => {
  host = await createPluginTestHost(setup);
  path = `/api/v1/p/${(await host.createProject()).id}/notes`;
});
afterEach(async () => { await host.close(); });

const add = (text: unknown) => host.request(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
const texts = async () => (await (await host.request(path)).json() as { notes: { text: string }[] }).notes.map(note => note.text);

it('saves a note with the project and lists the newest first', async () => {
  expect(await texts()).toEqual([]);
  expect((await add('  Ask for a review ')).status).toBe(201);
  expect((await add('Update the docs')).status).toBe(201);
  expect(await texts()).toEqual(['Update the docs', 'Ask for a review']);
});

it.each([['an empty note', '   '], ['a long note', 'x'.repeat(NOTE_MAX_LENGTH + 1)], ['a number', 1]])('refuses %s and saves nothing', async (_name, text) => {
  expect((await add(text)).status).toBe(400);
  expect(await texts()).toEqual([]);
});

it('refuses a note when the project is full', async () => {
  const note = (id: number) => ({ id: String(id), text: `Note ${id}`, createdAt: '2026-01-01T00:00:00.000Z' });
  await host.setProjectKeys({ exampleNotes: Array.from({ length: MAX_NOTES }, (_, id) => note(id)) });
  expect((await add('One more')).status).toBe(409);
  expect(await texts()).toHaveLength(MAX_NOTES);
});
