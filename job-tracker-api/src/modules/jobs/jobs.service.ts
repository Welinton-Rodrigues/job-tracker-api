import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';

@Injectable()
export class JobsService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('job-extraction') private jobExtractionQueue: Queue,
  ) {}

  async create(dto: CreateJobDto) {
    const job = await this.prisma.job.create({ data: dto });
    await this.jobExtractionQueue.add('extract', { jobId: job.id });
    return job;
  }

  findAll() {
    return this.prisma.job.findMany({ orderBy: { createdAt: 'desc' } });
  }

  findOne(id: string) {
    return this.prisma.job.findUnique({ where: { id } });
  }

  async remove(id: string) {
    await this.prisma.application.deleteMany({ where: { jobId: id } });
    return this.prisma.job.delete({ where: { id } });
  }
}
