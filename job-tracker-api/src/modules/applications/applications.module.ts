import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ApplicationsService } from './applications.service';
import { ApplicationsController } from './applications.controller';

@Module({
  imports: [BullModule.registerQueue({ name: 'match' })],
  providers: [ApplicationsService],
  controllers: [ApplicationsController],
})
export class ApplicationsModule {}
