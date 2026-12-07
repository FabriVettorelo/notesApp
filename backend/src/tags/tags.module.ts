import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TagsController } from './tags.controller.js';
import { TagsService } from './tags.service.js';
import { TagsRepository } from './tags.repository.js';

@Module({
  imports: [AuthModule],
  controllers: [TagsController],
  providers: [TagsService, TagsRepository],
})
export class TagsModule {}
