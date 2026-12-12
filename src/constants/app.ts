/** Per-app identity. Every storage key and the database name derive from this. */
export const APP_CONFIG = {
  name: 'Dev Pocket',
  storagePrefix: 'dev-pocket',
  databaseName: 'dev-pocket.db',
  accent: {
    light: '#7C3AED',
    lightSoft: '#EDE9FE',
    dark: '#C4B5FD',
    darkSoft: '#2A1E47',
  },
} as const;
