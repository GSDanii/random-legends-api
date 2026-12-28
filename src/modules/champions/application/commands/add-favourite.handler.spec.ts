import { unauthenticated } from '../../../../building-blocks/domain/app-error';
import { err, ok } from '../../../../building-blocks/domain/result';
import { InMemoryFavourites } from '../../testing/fakes';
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

    await expect(handler.execute(command)).resolves.toEqual(ok(undefined));
    expect(favourites.saved).toEqual([{ ...command, createdAt: now }]);
  });

  it('succeeds again for a champion that already is a favourite', async () => {
    const { favourites, handler } = setup();
    await handler.execute(command);

    await expect(handler.execute(command)).resolves.toEqual(ok(undefined));
    expect(favourites.saved).toHaveLength(1);
  });

  it.each(['Teemo', 'a\u0000b'])('does not find the champion %j', async (championId) => {
    const { favourites, handler } = setup();

    await expect(handler.execute({ ...command, championId })).resolves.toMatchObject({
      ok: false,
      error: { code: 'champion_not_found' },
    });
    expect(favourites.saved).toEqual([]);
  });

  it('passes on that the user no longer exists', async () => {
    const { favourites, handler } = setup();
    favourites.add = () => Promise.resolve(err(unauthenticated));

    await expect(handler.execute(command)).resolves.toEqual(err(unauthenticated));
  });
});
