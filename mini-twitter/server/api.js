import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { Comment, Post } from './schemas.js';

const port = Number(process.env.PORT || 5000);
const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mini_twitter';

try {
  await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB || 'mini_twitter',
    serverSelectionTimeoutMS: 10000,
  });
  await Promise.all([Post.init(), Comment.init()]);

  if (process.argv.includes('--dev')) {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true } });
    app.use(vite.middlewares);
  } else {
    const { default: express } = await import('express');
    app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))));
  }

  const server = app.listen(port, '0.0.0.0', () => {
    console.log('MongoDB connected');
    console.log('Server listening on port ' + port);
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    }));
  }
} catch (error) {
  console.error('Server startup failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
}
