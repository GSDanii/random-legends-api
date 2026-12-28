import type { ChampionSummary } from '../../application/ports/champion.finder';
import type { DataDragonUrls } from '../data-dragon/data-dragon-urls';

export type SummaryRow = Omit<ChampionSummary, 'imageUrl'>;
export type VersionedSummaryRow = SummaryRow & { version: string };

export const toSummary = (
  row: SummaryRow,
  version: string,
  urls: DataDragonUrls,
): ChampionSummary => ({ ...row, imageUrl: urls.championImage(version, row.id) });
