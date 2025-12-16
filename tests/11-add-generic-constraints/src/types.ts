export interface Entity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User extends Entity {
  name: string;
  email: string;
  role: 'admin' | 'user';
}

export interface Post extends Entity {
  title: string;
  content: string;
  authorId: string;
  published: boolean;
}

export interface Comment extends Entity {
  postId: string;
  authorId: string;
  text: string;
}
