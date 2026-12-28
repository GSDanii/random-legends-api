import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ApplicationExceptionFilter } from '#shared/infrastructure/filter/exception.filter';

@Module({
  providers: [
    {
      provide: APP_FILTER,
      useClass: ApplicationExceptionFilter,
    },
  ],
})
export class HttpModule {}
