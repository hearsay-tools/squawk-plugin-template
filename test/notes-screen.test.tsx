import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import NotesScreen from 'plugin/screen.mjs';
import { renderWithCockpitKit } from '@hearsay-tools/squawk/cockpit-kit/test';

afterEach(cleanup);

it('adds a note, clears the field and shows the new list', async () => {
  const notes: { id: string; text: string }[] = [];
  renderWithCockpitKit(<NotesScreen />, {
    projectId: 'shop',
    onPluginApi: ({ url, method, body }) => {
      if (new URL(url, location.origin).pathname !== '/api/v1/p/shop/notes') throw new Error(url);
      if (method === 'GET') return { notes };
      notes.unshift({ id: String(notes.length), text: (body as { text: string }).text });
      return notes[0];
    },
  });
  expect(screen.getByRole('status').textContent).toBe('Loading notes…');
  await screen.findByText('No notes yet.');
  expect(screen.queryByRole('status')).toBeNull();
  const field = screen.getByLabelText<HTMLInputElement>('New note');
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Add note' });
  expect(button.disabled).toBe(true);
  fireEvent.change(field, { target: { value: 'Update the docs' } });
  fireEvent.click(button);
  expect((await screen.findByRole('listitem')).textContent).toBe('Update the docs');
  expect(field.value).toBe('');
});

it('saves a note once when the user submits twice', async () => {
  let finish = (_note: unknown) => {};
  const saved: unknown[] = [];
  renderWithCockpitKit(<NotesScreen />, {
    projectId: 'shop',
    onPluginApi: ({ method, body }) => {
      if (method === 'GET') return { notes: [] };
      saved.push(body);
      return new Promise(resolve => { finish = resolve; });
    },
  });
  const field = screen.getByLabelText<HTMLInputElement>('New note');
  fireEvent.change(field, { target: { value: 'Update the docs' } });
  fireEvent.submit(field.form!);
  fireEvent.submit(field.form!);
  await waitFor(() => { expect(saved).toEqual([{ text: 'Update the docs' }]); });
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Add note' }).disabled).toBe(true);
  finish({ id: '1', text: 'Update the docs' });
  await waitFor(() => { expect(field.value).toBe(''); });
  expect(saved).toHaveLength(1);
});

it('shows the error of the server and keeps the text', async () => {
  renderWithCockpitKit(<NotesScreen />, {
    projectId: 'shop',
    onPluginApi: ({ method }) => method === 'GET' ? { notes: [] } : Response.json({ error: 'The project is full.' }, { status: 409 }),
  });
  const field = screen.getByLabelText<HTMLInputElement>('New note');
  fireEvent.change(field, { target: { value: 'One more' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add note' }));
  expect((await screen.findByRole('alert')).textContent).toBe('The project is full.');
  expect(field.value).toBe('One more');
});
