import { z, type HttpBundleRouteDefinition } from '@hearsay-tools/squawk/plugin';
import { createProjectRoutes, jsonZodValidator, projectPluginData } from '@hearsay-tools/squawk/plugin/feature';
import { MAX_NOTES, NOTE_MAX_LENGTH } from './constants.ts';

const noteSchema = z.object({ id: z.string(), text: z.string(), createdAt: z.string() });
const newNoteSchema = z.object({ text: z.string().trim().min(1).max(NOTE_MAX_LENGTH) }).strict();

export type Note = z.infer<typeof noteSchema>;
export interface NotesResponse { notes: Note[] }

/** Squawk saves this key with the project. A plugin that is installed beside this one must use another key. */
const KEY = 'exampleNotes';

/** A user can edit the saved file, so check what it holds. A wrong value is an error, never an empty list that the next write saves. */
function savedNotes(values: Record<string, unknown> | undefined): Note[] {
  return z.array(noteSchema).parse(values?.[KEY] ?? []);
}

/** `GET` and `POST /api/v1/p/<project>/notes`. */
export const notesRoute: HttpBundleRouteDefinition = {
  kind: 'bundle',
  id: 'notes',
  scope: 'project',
  createRoutes: () => createProjectRoutes()
    .get('/notes', async c => {
      const saved = await projectPluginData(c.get('project'), [KEY]).read();
      return c.json({ notes: savedNotes(saved?.values) } satisfies NotesResponse);
    })
    .post('/notes', jsonZodValidator(newNoteSchema), async c => {
      const note: Note = { id: crypto.randomUUID(), text: c.req.valid('json').text, createdAt: new Date().toISOString() };
      const saved = await projectPluginData(c.get('project'), [KEY]).update(values => {
        const notes = savedNotes(values);
        return notes.length < MAX_NOTES ? { [KEY]: [note, ...notes] } : undefined;
      });
      if (!saved) return c.json({ error: `A project holds at most ${MAX_NOTES} notes.` }, 409);
      return c.json(note, 201);
    }),
};
