import { Post } from '#community/domain/entity/post.entity';
import type { PostRepository } from '#community/domain/repository/post.repository';
import type { PostGetter } from '#community/domain/service/post-getter.service';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import type { DeletePostCommand } from './delete-post.command';

export class DeletePostHandler implements CommandHandler<DeletePostCommand> {
  constructor(
    private readonly getter: PostGetter,
    private readonly posts: PostRepository,
  ) {}

  async handle({ id, actor }: DeletePostCommand): Promise<void> {
    const post = Post.rehydrate(await this.getter.get(id));
    post.authorizeDeletion(actor);
    if (!(await this.posts.delete(post.id))) throw new PostNotFoundException();
  }
}
