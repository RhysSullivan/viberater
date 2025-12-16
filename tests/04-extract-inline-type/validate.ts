import {
  fetchUser,
  updateUser,
  createUser,
  deleteUser,
  fetchPost,
  createPost,
  updatePost,
  listPostsByAuthor,
  type User,
  type CreateUserData,
  type Post,
  type CreatePostData,
} from "./src/api";

async function validate(): Promise<void> {
  // Validate User operations
  const user: User = await fetchUser("user-1");
  console.log("fetchUser:", user.id, user.name, user.email);

  const userData: CreateUserData = {
    name: "Jane Doe",
    email: "jane@example.com",
    avatar: "https://example.com/avatar.png",
  };

  const updatedUser: User = await updateUser("user-1", userData);
  console.log("updateUser:", updatedUser.id, updatedUser.name);

  const newUser: User = await createUser(userData);
  console.log("createUser:", newUser.id, newUser.name);

  const deletedUser: User | null = await deleteUser("user-1");
  console.log("deleteUser:", deletedUser);

  // Validate Post operations
  const post: Post = await fetchPost("post-1");
  console.log("fetchPost:", post.id, post.title);

  const postData: CreatePostData = {
    title: "New Post",
    content: "Post content here",
    authorId: "user-1",
    published: true,
    tags: ["tech", "news"],
  };

  const newPost: Post = await createPost(postData);
  console.log("createPost:", newPost.id, newPost.title);

  const updatedPost: Post = await updatePost("post-1", postData);
  console.log("updatePost:", updatedPost.id, updatedPost.title);

  const posts: Post[] = await listPostsByAuthor("user-1");
  console.log("listPostsByAuthor:", posts.length);

  console.log("All validations passed!");
}

validate().catch(console.error);
