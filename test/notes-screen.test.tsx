import { cleanup, fireEvent, screen } from '@testing-library/react';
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
  await screen.findByText('No notes yet.');
  const field = screen.getByLabelText<HTMLInputElement>('New note');
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Add note' });
  expect(button.disabled).toBe(true);
  fireEvent.change(field, { target: { value: 'Update the docs' } });
  fireEvent.click(button);
  expect((await screen.findByRole('listitem')).textContent).toBe('Update the docs');
  expect(field.value).toBe('');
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
