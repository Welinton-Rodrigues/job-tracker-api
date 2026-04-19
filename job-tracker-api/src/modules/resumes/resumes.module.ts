import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ResumesService } from './resumes.service';
import { ResumesController } from './resumes.controller';

@Module({
  imports: [BullModule.registerQueue({ name: 'resume-extraction' })],
  providers: [ResumesService],
  controllers: [ResumesController],
  exports: [ResumesService],
})
export class ResumesModule {}
