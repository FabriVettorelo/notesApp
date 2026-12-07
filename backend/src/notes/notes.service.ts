import { Injectable, NotFoundException } from '@nestjs/common';
import { NotesRepository, type NoteWithTags } from './notes.repository.js';
import type { CreateNoteDto } from './dto/create-note.dto.js';
import type { UpdateNoteDto } from './dto/update-note.dto.js';

@Injectable()
export class NotesService {
  constructor(private readonly notesRepository: NotesRepository) {}

  create(dto: CreateNoteDto): Promise<NoteWithTags> {
    return this.notesRepository.create(dto);
  }

  findAll(archived?: boolean, category?: string): Promise<NoteWithTags[]> {
    return this.notesRepository.findMany(archived, category);
  }

  async findOne(id: number): Promise<NoteWithTags> {
    const note = await this.notesRepository.findById(id);
    if (!note) {
      throw new NotFoundException(`Note ${id} not found`);
    }
    return note;
  }

  async update(id: number, dto: UpdateNoteDto): Promise<NoteWithTags> {
    await this.findOne(id);
    return this.notesRepository.update(id, dto);
  }

  async setArchived(id: number, archived: boolean): Promise<NoteWithTags> {
    await this.findOne(id);
    return this.notesRepository.update(id, { archived });
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.notesRepository.delete(id);
  }
}
