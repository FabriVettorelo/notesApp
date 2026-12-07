import { useState } from 'react';
import { Archive, ArchiveRestore, Clock3, Hash, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import type { Note } from '../types';
import { formatRelativeDate } from '../lib/format';

type NoteCardProps = {
  note: Note;
  onEdit: () => void;
  onDelete: () => void;
  onToggleArchive: () => void;
};

export function NoteCard({ note, onEdit, onDelete, onToggleArchive }: NoteCardProps) {
  const [isMobileActionsOpen, setIsMobileActionsOpen] = useState(false);

  return (
    <article
      className={`group relative flex min-h-[264px] flex-col overflow-hidden rounded-[24px] border border-ink/10 p-6 shadow-[0_8px_30px_rgba(29,35,33,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(29,35,33,0.1)] ${note.archived ? 'bg-coral-200 text-coral-950' : 'bg-yellow-100 text-ink'}`}
    >
      {note.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {note.tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 rounded-full bg-white/65 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-ink/65"
            >
              <Hash className="h-3 w-3" />
              {tag.name}
            </span>
          ))}
        </div>
      )}

      <h3 className="max-w-[92%] font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink">
        {note.title}
      </h3>
      <p className="mt-3 line-clamp-3 max-w-[95%] text-[14px] leading-6 text-ink/65">{note.content}</p>

      <div className="mt-auto flex items-end justify-between gap-4 pt-7">
        <div className="flex items-center gap-2 text-xs font-medium text-ink/50">
          <Clock3 className="h-3.5 w-3.5" />
          {formatRelativeDate(note.updatedAt)}
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsMobileActionsOpen((open) => !open)}
            aria-label={`Open actions for ${note.title}`}
            aria-expanded={isMobileActionsOpen}
            aria-controls={`note-actions-${note.id}`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 text-ink/70 transition hover:bg-white hover:text-ink md:hidden"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
          {isMobileActionsOpen && (
            <div
              id={`note-actions-${note.id}`}
              role="menu"
              aria-label={`Actions for ${note.title}`}
              className="absolute bottom-12 right-0 z-10 flex min-w-[170px] flex-col gap-1 rounded-2xl border border-ink/10 bg-canvas p-2 shadow-[0_12px_30px_rgba(29,35,33,0.16)] md:hidden"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsMobileActionsOpen(false);
                  onEdit();
                }}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink/75 transition hover:bg-white hover:text-ink"
              >
                <Pencil className="h-4 w-4" />
                Edit note
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsMobileActionsOpen(false);
                  onToggleArchive();
                }}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink/75 transition hover:bg-white hover:text-ink"
              >
                {note.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                {note.archived ? 'Restore note' : 'Archive note'}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsMobileActionsOpen(false);
                  onDelete();
                }}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-coral-500 transition hover:bg-coral-100"
              >
                <Trash2 className="h-4 w-4" />
                Delete note
              </button>
            </div>
          )}
          <div className="hidden gap-1 transition duration-200 md:flex md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-within:translate-y-0 md:focus-within:opacity-100">
            <button
              type="button"
              onClick={onEdit}
              title="Edit note"
              aria-label={`Edit ${note.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-ink/70 transition hover:bg-white hover:text-ink"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleArchive}
              title={note.archived ? 'Restore note' : 'Archive note'}
              aria-label={note.archived ? `Restore ${note.title}` : `Archive ${note.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-ink/70 transition hover:bg-white hover:text-ink"
            >
              {note.archived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onDelete}
              title="Delete note"
              aria-label={`Delete ${note.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-ink/70 transition hover:bg-coral-500 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
