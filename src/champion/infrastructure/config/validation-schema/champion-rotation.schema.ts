import Joi from 'joi';
import type { RiotChampionRotationDto } from '#champion/infrastructure/repository/riot-api/riot-api.types';

const championKeys = () => Joi.array().items(Joi.number().integer());

export const championRotationSchema = Joi.object<RiotChampionRotationDto, true>({
  sr: championKeys(),
  newplayer: championKeys(),
})
  .unknown()
  .prefs({
    presence: 'required',
    convert: false,
  });
