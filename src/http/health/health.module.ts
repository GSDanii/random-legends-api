import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { LiveController } from './live.controller';
import { ReadyController } from './ready.controller';

@Module({
  imports: [TerminusModule],
  controllers: [LiveController, ReadyController],
})
export class HealthModule {}
