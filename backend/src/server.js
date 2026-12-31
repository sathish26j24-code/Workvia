import { createApp } from './app.js';
import { env } from './config/env.js';
import { createDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';

async function start() {
  const db = await createDatabase({
    client: env.dbClient,
    mysql: env.mysql,
    dbPath: env.dbPath,
  });
  await seedDatabase(db);

  const app = createApp(db);
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`Workvia API (${db.dialect}) running on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start Workvia API:', err);
  process.exit(1);
});
