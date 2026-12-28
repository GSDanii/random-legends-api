import { UnauthenticatedError } from '#/building-blocks/domain/app-error';
import { ChampionNotFoundError } from '#/modules/champions/domain/errors';
import { InMemoryFavourites } from '#/modules/champions/testing/fakes';
import { AddFavouriteHandler } from './add-favourite.handler';

const now = new Date('2026-01-01T00:00:00.000Z');
const command = { userId: 'user-1', championId: 'Ahri' };

function setup() {
  const favourites = new InMemoryFavourites();
  const handler = new AddFavouriteHandler(favourites, { now: () => now });
  return { favourites, handler };
}

describe('AddFavouriteHandler', () => {
  it('saves the favourite with the current time', async () => {
    const { favourites, handler } = setup();

    await expect(handler.execute(command)).resolves.toBeUndefined();
    expect(favourites.saved).toEqual([{ ...command, createdAt: now }]);
  });

  it('succeeds again for a champion that already is a favourite', async () => {
    const { favourites, handler } = setup();
    await handler.execute(command);

    await expect(handler.execute(command)).resolves.toBeUndefined();
    expect(favourites.saved).toHaveLength(1);
  });

  it.each(['Teemo', 'a\u0000b'])('does not find the champion %j', async (championId) => {
    const { favourites, handler } = setup();

    const added = handler.execute({ ...command, championId });

    await expect(added).rejects.toThrow(ChampionNotFoundError);
    expect(favourites.saved).toEqual([]);
  });

  it('passes on that the user no longer exists', async () => {
    const { favourites, handler } = setup();
    favourites.add = () => Promise.reject(new UnauthenticatedError());

    await expect(handler.execute(command)).rejects.toThrow(UnauthenticatedError);
  });
});
