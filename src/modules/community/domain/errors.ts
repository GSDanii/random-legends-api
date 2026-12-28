import { AppError } from '#/building-blocks/domain/app-error';

export class InvalidPostTitleError extends AppError {
  constructor() {
    super(
      'validation',
      'invalid_post_title',
      'The title must be 3 to 120 characters long, without null characters',
    );
  }
}

export class InvalidPostBodyError extends AppError {
  constructor() {
    super(
      'validation',
      'invalid_post_body',
      'The text must be 1 to 3000 characters long, without null characters',
    );
  }
}

export class InvalidBuildError extends AppError {
  constructor() {
    super('validation', 'invalid_build', 'A build needs 1 to 6 different items');
  }
}

export class UnknownChampionError extends AppError {
  constructor() {
    super('validation', 'unknown_champion', 'The champion does not exist');
  }
}

export class UnknownItemError extends AppError {
  constructor() {
    super('validation', 'unknown_item', 'One of the items does not exist');
  }
}

export class PostNotFoundError extends AppError {
  constructor() {
    super('not-found', 'post_not_found', 'The post does not exist');
  }
}

export class NotPostAuthorError extends AppError {
  constructor() {
    super('forbidden', 'not_post_author', 'You are not allowed to do this to the post');
  }
}

export class InvalidCommentBodyError extends AppError {
  constructor() {
    super(
      'validation',
      'invalid_comment_body',
      'The comment must be 1 to 1000 characters long, without null characters',
    );
  }
}

export class CommentNotFoundError extends AppError {
  constructor() {
    super('not-found', 'comment_not_found', 'The comment does not exist');
  }
}

export class NotCommentAuthorError extends AppError {
  constructor() {
    super('forbidden', 'not_comment_author', 'You are not allowed to do this to the comment');
  }
}
