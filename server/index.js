import express from 'express';
import fs from 'fs';
import path from 'path';
import app, { DIST_DIR, ROOT_DIR } from './app.js';

async function startLocalServer() {
  const useDev = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';

  if (!useDev && fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      root: path.join(ROOT_DIR, 'client')
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT) || 3055;
  app.listen(PORT, () => {
    console.log(`Stuti Birthday Tribute server running at http://localhost:${PORT}`);
  });
}

startLocalServer().catch((err) => {
  console.error(err);
  process.exit(1);
});
