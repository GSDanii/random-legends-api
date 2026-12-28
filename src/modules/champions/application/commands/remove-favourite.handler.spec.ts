import { InMemoryFavourites } from '#/modules/champions/testing/fakes';
import { RemoveFavouriteHandler } from './remove-favourite.handler';

const createdAt = new Date('2026-01-01T00:00:00.000Z');
const mine = { userId: 'user-1', championId: 'Ahri', createdAt };
const theirs = { userId: 'user-2', championId: 'Ahri', createdAt };

function setup() {
  const favourites = new InMemoryFavourites();
  favourites.saved = [mine, theirs];
  return { favourites, handler: new RemoveFavouriteHandler(favourites) };
}

describe('RemoveFavouriteHandler', () => {
  it('removes only the favourite of that user, also when repeated', async () => {
    const { favourites, handler } = setup();

    await handler.execute(mine);
    await handler.execute(mine);

    expect(favourites.saved).toEqual([theirs]);
  });

  it('ignores an id that cannot exist', async () => {
    const { favourites, handler } = setup();
    let calls = 0;
    favourites.remove = () => {
      calls += 1;
      return Promise.resolve();
    };

    await handler.execute({ userId: 'user-1', championId: 'a\u0000b' });

    expect(calls).toBe(0);
  });
});
