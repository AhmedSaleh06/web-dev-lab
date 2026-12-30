import mongoose from 'mongoose';

const requiredText = { type: String, required: true, match: /\S/u };

export const postSchema = new mongoose.Schema({
  title: requiredText,
  name: requiredText,
  content: requiredText,
}, { collection: 'posts', versionKey: false });

export const commentSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  comment: requiredText,
}, { collection: 'comments', versionKey: false });

// Keep the lab compatible with Railway Trial's small MongoDB volume.
// No secondary index is needed for the small comment dataset.

export const Post = mongoose.model('Post', postSchema);
export const Comment = mongoose.model('Comment', commentSchema);
