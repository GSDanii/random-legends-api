import { NotFoundException } from '#shared/domain/exception/not-found.exception';

export class RiotAccountNotLinkedException extends NotFoundException {
  constructor() {
    super('riot_account_not_linked', 'No Riot account is linked');
  }
}
