import { Trash2 } from 'lucide-react';
import type { Note } from '../types';

type DeleteNoteDialogProps = {
  note: Note;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteNoteDialog({ note, onCancel, onConfirm }: DeleteNoteDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-note-title"
        aria-describedby="delete-note-description"
        onMouseDown={(event) => event.stopPropagation()}
        className="w-full max-w-[440px] rounded-t-[28px] bg-canvas p-6 shadow-[0_24px_80px_rgba(29,35,33,0.25)] sm:rounded-[28px] sm:p-8"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral-100 text-coral-500">
          <Trash2 className="h-5 w-5" />
        </div>
        <h2 id="delete-note-title" className="mt-5 font-display text-2xl font-semibold tracking-[-0.05em]">
          Delete this note?
        </h2>
        <p id="delete-note-description" className="mt-2 text-sm leading-6 text-ink/55">
          "{note.title}" will be permanently removed. This action cannot be undone.
        </p>
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} className="rounded-xl px-4 py-3 text-sm font-bold text-ink/50 transition hover:text-ink">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-coral-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-coral-500/90"
          >
            Delete note
          </button>
        </div>
      </div>
    </div>
  );
}
