import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Prisma } from '@prisma/client';

const include = { tags: true } satisfies Prisma.NoteInclude;

export type NoteWithTags = Prisma.NoteGetPayload<{ include: typeof include }>;

export interface NoteCreateData {
  title: string;
  content: string;
  categories?: string[];
}

export interface NoteUpdateData {
  title?: string;
  content?: string;
  archived?: boolean;
  categories?: string[];
}

function connectOrCreateTags(categories: string[]) {
  return categories.map((name) => ({
    where: { name },
    create: { name },
  }));
}

function toCreateTagsRelation(categories: string[] | undefined) {
  if (categories === undefined) return undefined;
  return {
    connectOrCreate: connectOrCreateTags(categories),
  } satisfies Prisma.TagCreateNestedManyWithoutNotesInput;
}

function toUpdateTagsRelation(categories: string[] | undefined) {
  if (categories === undefined) return undefined;
  return {
    set: [],
    connectOrCreate: connectOrCreateTags(categories),
  } satisfies Prisma.TagUpdateManyWithoutNotesNestedInput;
}

@Injectable()
export class NotesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: NoteCreateData): Promise<NoteWithTags> {
    const { categories, ...rest } = data;
    return this.prisma.note.create({
      data: { ...rest, tags: toCreateTagsRelation(categories) },
      include,
    });
  }

  findMany(archived?: boolean, category?: string): Promise<NoteWithTags[]> {
    return this.prisma.note.findMany({
      where: {
        ...(archived === undefined ? {} : { archived }),
        ...(category ? { tags: { some: { name: category } } } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      include,
    });
  }

  findById(id: number): Promise<NoteWithTags | null> {
    return this.prisma.note.findUnique({ where: { id }, include });
  }

  update(id: number, data: NoteUpdateData): Promise<NoteWithTags> {
    const { categories, ...rest } = data;
    return this.prisma.note.update({
      where: { id },
      data: { ...rest, tags: toUpdateTagsRelation(categories) },
      include,
    });
  }

  delete(id: number): Promise<NoteWithTags> {
    return this.prisma.note.delete({ where: { id }, include });
  }
}
