import { CreatePostRequest } from '#community/infrastructure/controller/post/create-post/create-post.request';

/** An edit replaces the whole content. */
export class UpdatePostRequest extends CreatePostRequest {}
