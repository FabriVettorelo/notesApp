import { Injectable } from '@nestjs/common';
import type { Tag } from '@prisma/client';
import { TagsRepository } from './tags.repository.js';

@Injectable()
export class TagsService {
  constructor(private readonly tagsRepository: TagsRepository) {}

  findAll(): Promise<Tag[]> {
    return this.tagsRepository.findMany();
  }
}
