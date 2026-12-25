import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { SquawkPlugin } from '@hearsay-tools/squawk/plugin';
import { notesRoute } from './notes.ts';

const file = (name: string) => fileURLToPath(new URL(name, import.meta.url));

/** Squawk calls this once, when it starts. Register every part of the plugin here. */
const setup: SquawkPlugin = api => {
  api.registerHttpRoute(notesRoute);
  // `hsq plugins build` writes style.css only for a screen that has styles.
  const stylePath = file('./style.css');
  api.registerCockpitScreen({
    id: 'notes', scope: 'project', route: '/notes', title: 'Notes', entryPath: file('./screen.mjs'),
    ...(existsSync(stylePath) ? { stylePath } : {}),
  });
  api.registerCockpitNavigation({
    id: 'notes', scope: 'project', label: 'Notes', icon: 'file-text', order: 90,
    target: { kind: 'page', path: '/notes' },
  });
};

export default setup;
