import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bullmq';
import { AiService } from '../../ai/ai.service';
import { PrismaService } from '../../../prisma/prisma.service';

@Processor('job-extraction')
export class JobExtractionProcessor {
  constructor(
    private aiService: AiService,
    private prisma: PrismaService,
  ) {}

  @Process('extract')
  async handle(job: Job<{ jobId: string }>) {
    const { jobId } = job.data;
    const jobRecord = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!jobRecord) return;

    try {
      const { skills, seniority } = await this.aiService.extractJobSkills(jobRecord.description);
      await this.prisma.job.update({
        where: { id: jobId },
        data: { extractedSkills: skills, seniority },
      });
    } catch {
      console.warn(`[job-extraction] Sem API key ou erro na IA — job ${jobId} ficará sem skills extraídas.`);
    }
  }
}
