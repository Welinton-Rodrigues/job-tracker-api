import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bullmq';
import { AiService } from '../../ai/ai.service';
import { PrismaService } from '../../../prisma/prisma.service';

@Processor('resume-extraction')
export class ResumeExtractionProcessor {
  constructor(
    private aiService: AiService,
    private prisma: PrismaService,
  ) {}

  @Process('extract')
  async handle(job: Job<{ resumeId: string }>) {
    const { resumeId } = job.data;
    const resume = await this.prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume) return;

    try {
      const skills = await this.aiService.extractResumeSkills(resume.content);
      await this.prisma.resume.update({
        where: { id: resumeId },
        data: { skills },
      });
    } catch {
      console.warn(`[resume-extraction] Sem API key ou erro na IA — resume ${resumeId} ficará sem skills extraídas.`);
    }
  }
}
