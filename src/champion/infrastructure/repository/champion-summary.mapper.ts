import type { ChampionSummary } from '#champion/domain/repository/champion.repository';
import type { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';

export type SummaryRow = Omit<ChampionSummary, 'imageUrl' | 'portraitUrl'>;
export type VersionedSummaryRow = SummaryRow & { version: string };

export const SUMMARY_COLUMNS = [
  'champion.id AS id',
  'champion.name AS name',
  'champion.title AS title',
  'champion.tags AS tags',
  'sync.version AS version',
];

export const toSummary = (
  row: SummaryRow,
  version: string,
  urls: DataDragonUrls,
): ChampionSummary => ({
  ...row,
  imageUrl: urls.championImage(version, row.id),
  portraitUrl: urls.championPortrait(row.id),
});
