import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Label, pluginApiRequest, ReadingPage } from '@hearsay-tools/squawk/cockpit-kit';
import { NOTE_MAX_LENGTH } from '../constants.ts';
import type { Note, NotesResponse } from '../notes.ts';

const message = (error: unknown) => error instanceof Error ? error.message : String(error);

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>();
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await pluginApiRequest<NotesResponse>('/notes', { signal });
      setNotes(response.notes);
      setError(undefined);
    } catch (reason) {
      if (!signal?.aborted) setError(message(reason));
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => { controller.abort(); };
  }, [load]);

  const add = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await pluginApiRequest<Note>('/notes', { method: 'POST', body: { text } });
      setText('');
      await load();
    } catch (reason) {
      setError(message(reason));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ReadingPage route="notes" density="full" header={{ title: 'Notes', subtitle: 'Short notes about this project.' }}>
      <form className="flex flex-wrap items-end gap-2" onSubmit={event => { void add(event); }}>
        <div className="grid min-w-0 flex-1 gap-1">
          <Label htmlFor="new-note">New note</Label>
          <Input id="new-note" value={text} maxLength={NOTE_MAX_LENGTH} readOnly={saving} onChange={event => { setText(event.target.value); }} />
        </div>
        <Button type="submit" disabled={saving || text.trim() === ''}>Add note</Button>
      </form>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {!notes && !error && <p role="status" className="mt-6 text-sm text-muted-foreground">Loading notes…</p>}
      {notes?.length === 0 && <p className="mt-6 text-sm text-muted-foreground">No notes yet.</p>}
      {notes && notes.length > 0 && (
        <ul aria-label="Notes" className="mt-6 divide-y divide-border rounded-md border border-border">
          {notes.map(note => <li key={note.id} className="px-4 py-3 text-sm break-words">{note.text}</li>)}
        </ul>
      )}
    </ReadingPage>
  );
}
