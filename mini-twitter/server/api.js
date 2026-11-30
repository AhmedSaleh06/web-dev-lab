import express from 'express';
import { fileURLToPath } from 'node:url';

const app = express();
app.use(express.json());

const posts = [];
const commentsByPostId = {};

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

app.post('/posts', (req, res) => {
  const { name, title = name, content } = req.body ?? {};
  if (!hasText(title) || !hasText(content)) {
    return res.status(400).json({ error: 'A title and post content are required.' });
  }

  const post = { id: posts.length + 1, title, name: title, content };
  console.log('Adding this new post:', post);
  posts.push(post);
  commentsByPostId[post.id] = [];
  console.log('Posts:', posts);
  res.status(201).end();
});

app.get('/posts', (_req, res) => {
  res.json(posts);
});

app.param('postId', (_req, res, next, postId) => {
  const post = posts.find(post => String(post.id) === postId);
  if (!post) {
    return res.status(404).json({ error: 'Post not found.' });
  }
  res.locals.post = post;
  next();
});

app.get('/posts/:postId', (_req, res) => {
  res.json(res.locals.post);
});

app.get('/posts/:postId/comments', (_req, res) => {
  res.json(commentsByPostId[res.locals.post.id]);
});

app.post('/posts/:postId/comments', (req, res) => {
  const { comment } = req.body ?? {};
  if (!hasText(comment)) {
    return res.status(400).json({ error: 'Comment text is required.' });
  }

  const comments = commentsByPostId[res.locals.post.id];
  const newComment = { id: comments.length + 1, comment };
  comments.push(newComment);
  res.status(201).json(newComment);
});

if (process.argv.includes('--dev')) {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true, hmr: { host: 'localhost' } } });
  app.use(vite.middlewares);
} else {
  app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))));
}

app.listen(3000, 'localhost', (error) => {
  if (error) throw error;
  console.log('Server running on http://localhost:3000');
});
