import type { ChampionSummary } from '#champion/domain/repository/champion.repository';
import type { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';

export type SummaryRow = Omit<ChampionSummary, 'imageUrl'>;
export type VersionedSummaryRow = SummaryRow & { version: string };

export const toSummary = (
  row: SummaryRow,
  version: string,
  urls: DataDragonUrls,
): ChampionSummary => ({ ...row, imageUrl: urls.championImage(version, row.id) });
