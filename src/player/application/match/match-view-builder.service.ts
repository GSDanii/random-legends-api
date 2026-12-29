import type { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import type {
  MatchRunes,
  MatchTeam,
  PlayerPerformance,
  RuneTree,
} from '#player/domain/value-object/finished-match.value-object';
import { getOrFail } from '#shared/domain/lib/get-or-fail';

interface Played {
  readonly championKey: number;
  readonly itemIds: readonly number[];
  readonly spellIds: readonly number[];
}

export interface ChampionView {
  readonly id: string;
  readonly name: string;
  readonly imageUrl: string;
}

export interface PictureView {
  readonly id: number;
  readonly name: string | null;
  readonly imageUrl: string | null;
}

export interface PlayedView {
  readonly champion: ChampionView | null;
  readonly items: readonly PictureView[];
  readonly spells: readonly PictureView[];
}

export interface RuneTreeView {
  readonly style: PictureView;
  readonly selections: readonly PictureView[];
}

export interface RunesView {
  readonly primary: RuneTreeView;
  readonly secondary: RuneTreeView;
}

export type MatchView = Omit<PlayerPerformance, keyof Played | 'runes' | 'lineup'> &
  PlayedView & {
    readonly runes: { readonly keystone: PictureView; readonly secondary: PictureView } | null;
    readonly lineup: readonly (Omit<PlayerPerformance['lineup'][number], 'championKey'> & {
      readonly champion: ChampionView | null;
    })[];
  };

export type TeamView = Omit<MatchTeam, 'banKeys'> & {
  readonly bans: readonly (ChampionView | null)[];
};

interface UsedIds {
  readonly championKeys: readonly number[];
  readonly itemIds: readonly number[];
  readonly spellIds: readonly number[];
  readonly runeIds: readonly number[];
}

interface CatalogLookup {
  champion(key: number): ChampionView | null;
  played(played: Played): PlayedView;
  rune(id: number): PictureView;
}

const distinct = (ids: readonly number[]): number[] => [...new Set(ids)];

const runeIdsOf = (runes: MatchRunes | null): number[] =>
  runes
    ? [runes.primary, runes.secondary].flatMap(({ style, selections }) => [style, ...selections])
    : [];

export class MatchViewBuilder {
  constructor(private readonly catalog: CatalogGetter) {}

  async buildMatchViews(performances: readonly PlayerPerformance[]): Promise<MatchView[]> {
    const catalog = await this.lookUp({
      championKeys: [
        ...performances.map(({ championKey }) => championKey),
        ...performances.flatMap(({ lineup }) => lineup.map(({ championKey }) => championKey)),
      ],
      itemIds: performances.flatMap(({ itemIds }) => itemIds),
      spellIds: performances.flatMap(({ spellIds }) => spellIds),
      runeIds: performances.flatMap(({ runes }) =>
        runes ? [runes.keystone, runes.secondary] : [],
      ),
    });

    return performances.map(({ championKey, itemIds, spellIds, runes, lineup, ...rest }) => ({
      ...rest,
      ...catalog.played({
        championKey,
        itemIds,
        spellIds,
      }),
      runes: runes && {
        keystone: catalog.rune(runes.keystone),
        secondary: catalog.rune(runes.secondary),
      },
      lineup: lineup.map(({ championKey: key, ...player }) => ({
        ...player,
        champion: catalog.champion(key),
      })),
    }));
  }

  // Replaces what Riot gives as numbers with names and pictures.
  async buildMatchDetail<T extends Played & { readonly runes: MatchRunes | null }>(
    participants: readonly T[],
    teams: readonly MatchTeam[] | null,
  ) {
    const catalog = await this.lookUp({
      championKeys: [
        ...participants.map(({ championKey }) => championKey),
        ...(teams ?? []).flatMap(({ banKeys }) => banKeys),
      ],
      itemIds: participants.flatMap(({ itemIds }) => itemIds),
      spellIds: participants.flatMap(({ spellIds }) => spellIds),
      runeIds: participants.flatMap(({ runes }) => runeIdsOf(runes)),
    });
    const toRuneTree = ({ style, selections }: RuneTree): RuneTreeView => ({
      style: catalog.rune(style),
      selections: selections.map((id) => catalog.rune(id)),
    });

    return {
      participants: participants.map(({ championKey, itemIds, spellIds, runes, ...rest }) => ({
        ...rest,
        ...catalog.played({
          championKey,
          itemIds,
          spellIds,
        }),
        runes: runes && {
          primary: toRuneTree(runes.primary),
          secondary: toRuneTree(runes.secondary),
        },
      })),
      teams:
        teams &&
        teams.map(({ banKeys, ...team }) => ({
          ...team,
          bans: banKeys.map((key) => catalog.champion(key)),
        })),
    };
  }

  private async lookUp(used: UsedIds): Promise<CatalogLookup> {
    const [champions, items, spells, runes] = await Promise.all([
      this.catalog.getChampionsByKeys(distinct(used.championKeys)),
      this.catalog.getItemPictures(distinct(used.itemIds)),
      this.catalog.getSpellPictures(distinct(used.spellIds)),
      this.catalog.getRunePictures(distinct(used.runeIds)),
    ]);
    const champion = (key: number): ChampionView | null => {
      const found = champions.get(key);
      return found
        ? {
            id: found.id,
            name: found.name,
            imageUrl: found.imageUrl,
          }
        : null;
    };

    return {
      champion,
      played: ({ championKey, itemIds, spellIds }) => ({
        champion: champion(championKey),
        items: itemIds.map((id) => getOrFail(items, id)),
        spells: spellIds.map((id) => getOrFail(spells, id)),
      }),
      rune: (id) => getOrFail(runes, id),
    };
  }
}
