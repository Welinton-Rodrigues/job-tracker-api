import { Body, Controller, Delete, Get, Param, Post, Request, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ResumesService } from './resumes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('resumes')
export class ResumesController {
  constructor(private resumesService: ResumesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  create(
    @Request() req,
    @UploadedFile() file?: Express.Multer.File,
    @Body('content') content?: string,
  ) {
    return this.resumesService.create(req.user.id, file, content);
  }

  @Get()
  findAll(@Request() req) {
    return this.resumesService.findByUser(req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.resumesService.remove(id, req.user.id);
  }
}
