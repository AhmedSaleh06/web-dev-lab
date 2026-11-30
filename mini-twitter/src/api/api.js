async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (HTTP ${response.status})`);
  }
  const text = await response.text();
  if (text) return JSON.parse(text);
}

function postJson(path, data) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function getAllPosts() {
  return request('/posts');
}

export async function getPostDetails(postId) {
  const path = `/posts/${encodeURIComponent(postId)}`;
  const [post, comments] = await Promise.all([
    request(path),
    request(`${path}/comments`),
  ]);
  return { post, comments };
}

export function createNewPost({ name, title = name, content } = {}) {
  return postJson('/posts', { title, content });
}

export function createNewComment(postId, newCommentData) {
  return postJson(`/posts/${encodeURIComponent(postId)}/comments`, newCommentData);
}
