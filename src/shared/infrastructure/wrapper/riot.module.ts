import { HttpModule, HttpService } from '@nestjs/axios';
import { type DynamicModule, Module } from '@nestjs/common';
import type { Env } from '#/config/env';
import { RiotWrapper } from '#shared/infrastructure/wrapper/riot-wrapper';

@Module({})
export class RiotModule {
  /** Register it once: the pause after a 429 has to be shared by everyone who calls Riot. */
  static register(env: Pick<Env, 'RIOT_API_KEY' | 'RIOT_API_URL'>): DynamicModule {
    return {
      module: RiotModule,
      imports: [HttpModule.register({})],
      providers: [
        {
          provide: RiotWrapper,
          inject: [HttpService],
          useFactory: (http: HttpService) =>
            new RiotWrapper(http, { url: env.RIOT_API_URL, key: env.RIOT_API_KEY }),
        },
      ],
      exports: [RiotWrapper],
    };
  }
}
