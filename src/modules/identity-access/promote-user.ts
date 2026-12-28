// Wiring of the promotion, which runs without the HTTP application.
import { DataSource } from 'typeorm';
import { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import { databaseOptions } from '#/database/database.options';
import { PromoteUserHandler } from './application/commands/promote-user.handler';
import { userSchema } from './infrastructure/persistence/user.orm-entity';
import { TypeOrmUserRepository } from './infrastructure/persistence/typeorm-user.repository';

export async function promoteUser(databaseUrl: string, email: string) {
  const dataSource = new DataSource({ ...databaseOptions(databaseUrl), entities: [userSchema] });
  await dataSource.initialize();
  try {
    const users = new TypeOrmUserRepository(new TypeOrmUnitOfWork(dataSource));
    return await new PromoteUserHandler(users).execute({ email });
  } finally {
    await dataSource.destroy();
  }
}
