import { Module } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import type { DataSource } from 'typeorm';
import { SystemClock } from './system-clock';
import { TypeOrmUnitOfWork } from './typeorm-unit-of-work';

@Module({
  providers: [
    {
      provide: TypeOrmUnitOfWork,
      inject: [getDataSourceToken()],
      useFactory: (dataSource: DataSource) => new TypeOrmUnitOfWork(dataSource),
    },
    { provide: SystemClock, useFactory: () => new SystemClock() },
  ],
  exports: [TypeOrmUnitOfWork, SystemClock],
})
export class PersistenceModule {}
