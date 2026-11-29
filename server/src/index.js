
import { createApp } from './app.js';
import { config } from './config.js';
import { query } from './db/pool.js';

const app = createApp();

// Vercel imports the Express app as a serverless function.
export default app;

// Keep the existing local development server working.
if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(
      `Qirevane API listening on http://localhost:${config.port}`
    );

    if (config.devPayments) {
      console.log(
        'Development payment mode is ON — payments are simulated.'
      );
    }
  });

  // Clean expired sessions during local development.
  setInterval(() => {
    query(
      'DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP()'
    ).catch((error) => {
      console.error('Session cleanup failed:', error.message);
    });
  }, 3600_000).unref();
}

