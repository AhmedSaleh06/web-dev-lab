import express from 'express';
import mongoose from 'mongoose';
import { Comment, Post } from './schemas.js';

export const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function formatPost({ _id, title, name, content }) {
  return { id: _id.toHexString(), title, name, content };
}

function formatComment({ _id, comment }) {
  return { id: _id.toHexString(), comment };
}

app.post('/posts', async (req, res) => {
  const { name, title = name, content } = req.body ?? {};
  if (!hasText(title) || !hasText(content)) {
    return res.status(400).json({ error: 'A title and post content are required.' });
  }

  await Post.create({ title, name: title, content });
  res.status(201).end();
});

app.get('/posts', async (_req, res) => {
  const documents = await Post.find().sort({ _id: 1 }).lean();
  res.json(documents.map(formatPost));
});

app.param('postId', async (_req, res, next, postId) => {
  if (!mongoose.isObjectIdOrHexString(postId)) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  const post = await Post.findById(postId).lean();
  if (!post) {
    return res.status(404).json({ error: 'Post not found.' });
  }
  res.locals.post = post;
  next();
});

app.get('/posts/:postId', (_req, res) => {
  res.json(formatPost(res.locals.post));
});

app.get('/posts/:postId/comments', async (_req, res) => {
  const documents = await Comment.find({ postId: res.locals.post._id }).sort({ _id: 1 }).lean();
  res.json(documents.map(formatComment));
});

app.post('/posts/:postId/comments', async (req, res) => {
  const { comment } = req.body ?? {};
  if (!hasText(comment)) {
    return res.status(400).json({ error: 'Comment text is required.' });
  }

  const newComment = await Comment.create({ postId: res.locals.post._id, comment });
  res.status(201).json(formatComment(newComment));
});


export default app;
