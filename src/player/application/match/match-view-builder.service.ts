import type { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import type { PlayedMatch } from '#player/domain/entity/player-match.entity';
import { getOrFail } from '#shared/domain/lib/get-or-fail';

interface Played {
  readonly championKey: number;
  readonly itemIds: readonly number[];
}

export interface PlayedView {
  readonly champion: {
    readonly id: string;
    readonly name: string;
    readonly imageUrl: string;
  } | null;
  readonly items: readonly {
    readonly id: number;
    readonly name: string | null;
    readonly imageUrl: string | null;
  }[];
}

export type MatchView = Omit<PlayedMatch, keyof Played> & PlayedView;

export class MatchViewBuilder {
  constructor(private readonly catalog: CatalogGetter) {}

  // Field by field: a saved match also carries its owner, which must not be answered.
  async buildMatchViews(matches: readonly PlayedMatch[]): Promise<MatchView[]> {
    return await this.buildViews(
      matches.map((match) => ({
        id: match.id,
        championKey: match.championKey,
        queueId: match.queueId,
        position: match.position,
        win: match.win,
        remake: match.remake,
        kills: match.kills,
        deaths: match.deaths,
        assists: match.assists,
        minions: match.minions,
        itemIds: match.itemIds,
        durationSeconds: match.durationSeconds,
        startedAt: match.startedAt,
      })),
    );
  }

  // Replaces the champion and the items, which Riot gives as numbers, with their names and pictures.
  async buildViews<T extends Played>(
    played: readonly T[],
  ): Promise<(Omit<T, keyof Played> & PlayedView)[]> {
    const [champions, pictures] = await Promise.all([
      this.catalog.getChampionsByKeys([...new Set(played.map(({ championKey }) => championKey))]),
      this.catalog.getItemPictures([...new Set(played.flatMap(({ itemIds }) => itemIds))]),
    ]);

    return played.map(({ championKey, itemIds, ...rest }) => {
      const champion = champions.get(championKey);
      return {
        ...rest,
        champion: champion
          ? {
              id: champion.id,
              name: champion.name,
              imageUrl: champion.imageUrl,
            }
          : null,
        items: itemIds.map((id) => getOrFail(pictures, id)),
      };
    });
  }
}
