import type { PostRecord, PostRepository } from '#community/domain/repository/post.repository';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { isUuid } from '#shared/domain/lib/is-uuid';

export class PostGetter {
  constructor(private readonly posts: PostRepository) {}

  async get(id: string): Promise<PostRecord> {
    const post = isUuid(id) ? await this.posts.get(id) : null;
    if (!post) throw new PostNotFoundException();
    return post;
  }
}
