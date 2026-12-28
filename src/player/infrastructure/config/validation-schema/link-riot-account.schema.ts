import Joi from 'joi';
import { RiotPlatform } from '#player/domain/enum/riot-platform.enum';
import type { LinkRiotAccountRequest } from '#player/infrastructure/controller/riot-account/link-riot-account/link-riot-account.request';

// Only the shape: what makes a Riot ID belongs to the domain.
export const linkRiotAccountSchema = Joi.object<LinkRiotAccountRequest, true>({
  gameName: Joi.string().allow(''),
  tagLine: Joi.string().allow(''),
  platform: Joi.string().valid(...Object.values(RiotPlatform)),
}).prefs({ presence: 'required' });
