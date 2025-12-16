import { Repository } from './repository';
import { pick, omit, groupBy } from './transformers';
import { validateRequired } from './validators';

// These should be typed, but currently aren't
const userRepo = new Repository();
const postRepo = new Repository();

const user = userRepo.create({
  name: 'John',
  email: 'john@example.com',
  role: 'user',
});
// user is 'any' - should be User

const publicUser = pick(user, ['id', 'name']);
// publicUser is 'any' - should be { id: string, name: string }

const errors = validateRequired(user, ['name', 'email']);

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

// Group posts by published status
const postsByStatus = groupBy(postRepo.findAll(), 'published');

// Get post without content
const postSummary = omit(post1, ['content']);

// Find published posts
const publishedPosts = postRepo.findWhere((p) => p.published);

// Export for validation
export { user, publicUser, errors, post1, post2, postsByStatus, postSummary, publishedPosts };
