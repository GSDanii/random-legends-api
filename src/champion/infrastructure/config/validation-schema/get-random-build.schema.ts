import Joi from 'joi';
import { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import type { GetRandomBuildRequest } from '#champion/infrastructure/controller/build/get-random-build/get-random-build.request';

export const getRandomBuildSchema = Joi.object<GetRandomBuildRequest, true>({
  tag: Joi.string()
    .valid(...Object.values(ChampionTag))
    .optional(),
}).prefs({ presence: 'required' });
