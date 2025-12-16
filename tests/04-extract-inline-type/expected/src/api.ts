/**
 * API module for user and post management
 * Contains CRUD operations for the main entities
 */

/**
 * Represents a user in the system
 */
export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  createdAt: Date;
};

/**
 * Data required to create or update a user
 */
export type CreateUserData = {
  name: string;
  email: string;
  avatar: string | null;
};

/**
 * Represents a post in the system
 */
export type Post = {
  id: string;
  title: string;
  content: string;
  authorId: string;
  published: boolean;
  tags: string[];
};

/**
 * Data required to create or update a post
 */
export type CreatePostData = {
  title: string;
  content: string;
  authorId: string;
  published: boolean;
  tags: string[];
};

/**
 * Fetches a user by their unique identifier
 */
export function fetchUser(id: string): Promise<User> {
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
export function updateUser(id: string, data: CreateUserData): Promise<User> {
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
export function createUser(data: CreateUserData): Promise<User> {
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
export function deleteUser(_id: string): Promise<User | null> {
  return Promise.resolve(null);
}

/**
 * Fetches a post by its unique identifier
 */
export function fetchPost(id: string): Promise<Post> {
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
export function createPost(data: CreatePostData): Promise<Post> {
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
export function updatePost(id: string, data: CreatePostData): Promise<Post> {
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
export function listPostsByAuthor(_authorId: string): Promise<Post[]> {
  return Promise.resolve([]);
}
