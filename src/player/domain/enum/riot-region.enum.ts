import { RiotPlatform } from '#player/domain/enum/riot-platform.enum';

/** The group of platforms that serves matches. */
export enum RiotRegion {
  Americas = 'americas',
  Asia = 'asia',
  Europe = 'europe',
  Sea = 'sea',
}

const REGIONS: Record<RiotPlatform, RiotRegion> = {
  [RiotPlatform.Br1]: RiotRegion.Americas,
  [RiotPlatform.La1]: RiotRegion.Americas,
  [RiotPlatform.La2]: RiotRegion.Americas,
  [RiotPlatform.Na1]: RiotRegion.Americas,
  [RiotPlatform.Jp1]: RiotRegion.Asia,
  [RiotPlatform.Kr]: RiotRegion.Asia,
  [RiotPlatform.Eun1]: RiotRegion.Europe,
  [RiotPlatform.Euw1]: RiotRegion.Europe,
  [RiotPlatform.Me1]: RiotRegion.Europe,
  [RiotPlatform.Ru]: RiotRegion.Europe,
  [RiotPlatform.Tr1]: RiotRegion.Europe,
  [RiotPlatform.Oc1]: RiotRegion.Sea,
  [RiotPlatform.Sg2]: RiotRegion.Sea,
  [RiotPlatform.Tw2]: RiotRegion.Sea,
  [RiotPlatform.Vn2]: RiotRegion.Sea,
};

export const regionOf = (platform: RiotPlatform): RiotRegion => REGIONS[platform];
