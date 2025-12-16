import { Repository } from './repository';
import { pick, omit, groupBy } from './transformers';
import { validateRequired } from './validators';
import type { User, Post } from './types';

// Now properly typed with generics
const userRepo = new Repository<User>();
const postRepo = new Repository<Post>();

const user = userRepo.create({
  name: 'John',
  email: 'john@example.com',
  role: 'user',
});
// user is now User

const publicUser = pick(user, ['id', 'name']);
// publicUser is now { id: string, name: string }

const errors = validateRequired(user, ['name', 'email']);
// fields are constrained to keys of User

// Create some posts
const post1 = postRepo.create({
  title: 'First Post',
  content: 'Hello world',
  authorId: user.id,
  published: true,
});

const post2 = postRepo.create({
  title: 'Second Post',
  content: 'Another post',
  authorId: user.id,
  published: false,
});

// Group posts by published status - properly typed
const postsByStatus = groupBy(postRepo.findAll(), 'published');

// Get post without content - properly typed as Omit<Post, 'content'>
const postSummary = omit(post1, ['content']);

// Find published posts - returns Post[]
const publishedPosts = postRepo.findWhere((p) => p.published);

// Export for validation
export { user, publicUser, errors, post1, post2, postsByStatus, postSummary, publishedPosts };
