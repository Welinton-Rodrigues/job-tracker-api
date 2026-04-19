import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { AiModule } from '../ai/ai.module';
import { JobExtractionProcessor } from './processors/job-extraction.processor';
import { ResumeExtractionProcessor } from './processors/resume-extraction.processor';
import { MatchProcessor } from './processors/match.processor';

@Module({
  imports: [
    AiModule,
    BullModule.registerQueue(
      { name: 'job-extraction' },
      { name: 'resume-extraction' },
      { name: 'match' },
    ),
  ],
  providers: [JobExtractionProcessor, ResumeExtractionProcessor, MatchProcessor],
})
export class QueueModule {}
