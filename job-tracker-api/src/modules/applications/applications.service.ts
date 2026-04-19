import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('match') private matchQueue: Queue,
  ) {}

  async create(userId: string, dto: CreateApplicationDto) {
    const application = await this.prisma.application.create({
      data: { userId, jobId: dto.jobId, notes: dto.notes, status: 'pending' },
    });
    await this.matchQueue.add('calculate', { applicationId: application.id });
    return application;
  }

  findByUser(userId: string) {
    return this.prisma.application.findMany({
      where: { userId },
      include: { job: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: string) {
    return this.prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });
  }

  async remove(id: string, userId: string) {
    return this.prisma.application.deleteMany({ where: { id, userId } });
  }
}
