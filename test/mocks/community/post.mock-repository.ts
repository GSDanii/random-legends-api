import type { PostRepository } from '#community/domain/repository/post.repository';

export class PostMockRepository implements PostRepository {
  matching = jest.fn();
  get = jest.fn();
  existsById = jest.fn();
  delete = jest.fn();
}
