import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bullmq';
import { AiService } from '../../ai/ai.service';
import { PrismaService } from '../../../prisma/prisma.service';

interface MatchBreakdown {
  matched: string[];
  missing: string[];
  summary: string;
}

@Processor('match')
export class MatchProcessor {
  constructor(
    private aiService: AiService,
    private prisma: PrismaService,
  ) {}

  @Process('calculate')
  async handle(job: Job<{ applicationId: string }>) {
    const { applicationId } = job.data;
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true, user: { include: { resumes: true } } },
    });
    if (!application) return;

    const latestResume = application.user.resumes[0];
    if (!latestResume) return;

    let matchScore: number;
    let breakdown: MatchBreakdown;

    if (application.job.extractedSkills && (application.job.extractedSkills as string[]).length > 0) {
      const resumeSkills = latestResume.skills as string[];
      const jobSkills = application.job.extractedSkills as string[];
      const matched = jobSkills.filter((s) => resumeSkills.map((r) => r.toLowerCase()).includes(s.toLowerCase()));
      const missing = jobSkills.filter((s) => !resumeSkills.map((r) => r.toLowerCase()).includes(s.toLowerCase()));
      matchScore = this.aiService.calculateMatchScore(resumeSkills, jobSkills);
      breakdown = this.buildBreakdown(matched, missing, matchScore);
    } else {
      const { score, matched, missing } = this.textBasedMatch(application.job.description, latestResume.content);
      matchScore = score;
      breakdown = this.buildBreakdown(matched, missing, matchScore);
    }

    await this.prisma.application.update({
      where: { id: applicationId },
      data: { matchScore, matchBreakdown: breakdown as object },
    });
  }

  private buildBreakdown(matched: string[], missing: string[], score: number): MatchBreakdown {
    let summary: string;
    if (score >= 70) {
      summary = `Ótima compatibilidade! Você tem ${matched.length} de ${matched.length + missing.length} skills exigidas.`;
    } else if (score >= 40) {
      summary = `Compatibilidade média. Você tem ${matched.length} skills, mas ainda faltam ${missing.length} para ser um candidato mais forte.`;
    } else {
      summary = `Compatibilidade baixa. Das ${matched.length + missing.length} skills exigidas, você possui apenas ${matched.length}. Vale estudar as skills que faltam.`;
    }
    return { matched, missing, summary };
  }

  private textBasedMatch(jobDescription: string, resumeContent: string): { score: number; matched: string[]; missing: string[] } {
    const stopWords = new Set(['de', 'a', 'o', 'e', 'do', 'da', 'em', 'um', 'uma', 'para', 'com', 'the', 'and', 'or', 'in', 'of', 'to', 'is', 'that', 'for', 'no', 'na', 'os', 'as', 'se', 'por', 'mais', 'uma']);
    const tokenize = (text: string) =>
      [...new Set(text.toLowerCase().match(/[a-z0-9#+.]{2,}/g)?.filter((w) => !stopWords.has(w)) ?? [])];

    const jobWords = tokenize(jobDescription);
    const resumeWords = new Set(tokenize(resumeContent));

    const matched = jobWords.filter((w) => resumeWords.has(w));
    const missing = jobWords.filter((w) => !resumeWords.has(w)).slice(0, 10);
    const score = jobWords.length > 0 ? Math.round((matched.length / jobWords.length) * 100) : 0;

    return { score, matched: matched.slice(0, 10), missing };
  }
}
