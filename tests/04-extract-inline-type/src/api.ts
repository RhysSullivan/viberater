/**
 * API module for user and post management
 * Contains CRUD operations for the main entities
 */

/**
 * Fetches a user by their unique identifier
 */
export function fetchUser(
  id: string
): Promise<{ id: string; name: string; email: string; avatar: string | null; createdAt: Date }> {
  return Promise.resolve({
    id,
    name: "John Doe",
    email: "john@example.com",
    avatar: null,
    createdAt: new Date(),
  });
}

/**
 * Updates an existing user's information
 */
export function updateUser(
  id: string,
  data: { name: string; email: string; avatar: string | null }
): Promise<{ id: string; name: string; email: string; avatar: string | null; createdAt: Date }> {
  return Promise.resolve({
    id,
    name: data.name,
    email: data.email,
    avatar: data.avatar,
    createdAt: new Date(),
  });
}

/**
 * Creates a new user in the system
 */
export function createUser(
  data: { name: string; email: string; avatar: string | null }
): Promise<{ id: string; name: string; email: string; avatar: string | null; createdAt: Date }> {
  return Promise.resolve({
    id: crypto.randomUUID(),
    name: data.name,
    email: data.email,
    avatar: data.avatar,
    createdAt: new Date(),
  });
}

/**
 * Deletes a user and returns their final state
 */
export function deleteUser(
  _id: string
): Promise<{ id: string; name: string; email: string; avatar: string | null; createdAt: Date } | null> {
  return Promise.resolve(null);
}

/**
 * Fetches a post by its unique identifier
 */
export function fetchPost(
  id: string
): Promise<{ id: string; title: string; content: string; authorId: string; published: boolean; tags: string[] }> {
  return Promise.resolve({
    id,
    title: "Sample Post",
    content: "This is the content",
    authorId: "user-1",
    published: true,
    tags: ["general"],
  });
}

/**
 * Creates a new post
 */
export function createPost(
  data: { title: string; content: string; authorId: string; published: boolean; tags: string[] }
): Promise<{ id: string; title: string; content: string; authorId: string; published: boolean; tags: string[] }> {
  return Promise.resolve({
    id: crypto.randomUUID(),
    title: data.title,
    content: data.content,
    authorId: data.authorId,
    published: data.published,
    tags: data.tags,
  });
}

/**
 * Updates an existing post
 */
export function updatePost(
  id: string,
  data: { title: string; content: string; authorId: string; published: boolean; tags: string[] }
): Promise<{ id: string; title: string; content: string; authorId: string; published: boolean; tags: string[] }> {
  return Promise.resolve({
    id,
    title: data.title,
    content: data.content,
    authorId: data.authorId,
    published: data.published,
    tags: data.tags,
  });
}

/**
 * Lists all posts by a specific author
 */
export function listPostsByAuthor(
  _authorId: string
): Promise<{ id: string; title: string; content: string; authorId: string; published: boolean; tags: string[] }[]> {
  return Promise.resolve([]);
}
