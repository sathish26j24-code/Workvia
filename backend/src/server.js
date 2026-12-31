import { createApp } from './app.js';
import { env } from './config/env.js';
import { createDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';

const db = createDatabase(env.dbPath);
seedDatabase(db);

const app = createApp(db);

app.listen(env.port, () => {
  console.log(`Workvia API running on http://localhost:${env.port}`);
});
