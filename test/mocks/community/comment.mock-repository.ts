import type { CommentRepository } from '#community/domain/repository/comment.repository';

export class CommentMockRepository implements CommentRepository {
  matching = jest.fn();
  get = jest.fn();
  save = jest.fn();
  delete = jest.fn();
}
