import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ResumesService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('resume-extraction') private resumeExtractionQueue: Queue,
  ) {}

  async create(userId: string, file?: Express.Multer.File, textContent?: string) {
    let content = textContent ?? '';

    if (file) {
      if (file.mimetype !== 'application/pdf') {
        throw new BadRequestException('Apenas arquivos PDF são aceitos.');
      }
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require('pdf-parse') as (buffer: Buffer) => Promise<{ text: string }>;
      const data = await pdfParse(file.buffer);
      content = data.text;
    }

    if (!content.trim()) {
      throw new BadRequestException('Conteúdo do currículo não pode estar vazio.');
    }

    const resume = await this.prisma.resume.create({
      data: { userId, content, skills: [] },
    });
    await this.resumeExtractionQueue.add('extract', { resumeId: resume.id });
    return resume;
  }

  findByUser(userId: string) {
    return this.prisma.resume.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  async remove(id: string, userId: string) {
    return this.prisma.resume.deleteMany({ where: { id, userId } });
  }
}
