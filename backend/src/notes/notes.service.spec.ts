import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { NotesService } from './notes.service.js';
import { NotesRepository, type NoteWithTags } from './notes.repository.js';

const note: NoteWithTags = {
  id: 1,
  title: 'A note',
  content: 'Some content',
  archived: false,
  createdAt: new Date(),
  updatedAt: new Date(),
  tags: [],
};

describe('NotesService', () => {
  let service: NotesService;
  let repository: {
    findMany: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    repository = {
      findMany: vi.fn().mockResolvedValue([note]),
      findById: vi.fn().mockResolvedValue(note),
      update: vi.fn().mockResolvedValue({ ...note, archived: true }),
      delete: vi.fn().mockResolvedValue(note),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [NotesService, { provide: NotesRepository, useValue: repository }],
    }).compile();

    service = module.get(NotesService);
  });

  it('passes the archived and category filters through to the repository', async () => {
    await service.findAll(false, 'Work');
    expect(repository.findMany).toHaveBeenCalledWith(false, 'Work');
  });

  it('throws NotFoundException when the note does not exist', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('archives a note by updating its archived flag', async () => {
    const result = await service.setArchived(1, true);
    expect(repository.update).toHaveBeenCalledWith(1, { archived: true });
    expect(result.archived).toBe(true);
  });

  it('does not delete a note that does not exist', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    expect(repository.delete).not.toHaveBeenCalled();
  });
});
