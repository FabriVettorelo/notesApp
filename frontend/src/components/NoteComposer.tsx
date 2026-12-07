import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { BookOpen, Check, Hash, Plus, X } from 'lucide-react';
import type { NoteDraft } from '../types';

type NoteComposerProps = {
  draft: NoteDraft;
  isEditing: boolean;
  allCategories: string[];
  onChange: (draft: NoteDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function NoteComposer({ draft, isEditing, allCategories, onChange, onSubmit, onClose }: NoteComposerProps) {
  const [categoryInput, setCategoryInput] = useState('');

  const selectableCategories = [...new Set([...allCategories, ...draft.categories])];

  function toggleCategory(category: string) {
    onChange({
      ...draft,
      categories: draft.categories.includes(category)
        ? draft.categories.filter((item) => item !== category)
        : [...draft.categories, category],
    });
  }

  function addCategory() {
    const category = categoryInput.trim();
    if (!category || draft.categories.length >= 10) return;
    if (!draft.categories.includes(category)) {
      onChange({ ...draft, categories: [...draft.categories, category] });
    }
    setCategoryInput('');
  }

  function handleCategoryKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      addCategory();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="composer-title"
        onMouseDown={(event) => event.stopPropagation()}
        className="w-full max-w-[580px] rounded-t-[28px] bg-canvas p-6 shadow-[0_24px_80px_rgba(29,35,33,0.25)] sm:rounded-[28px] sm:p-8"
      >
        <div className="mb-7 flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">
              <BookOpen className="h-3.5 w-3.5" /> {isEditing ? 'Refine your thought' : 'Capture a thought'}
            </div>
            <h2 id="composer-title" className="font-display text-3xl font-semibold tracking-[-0.06em]">
              {isEditing ? 'Edit note' : 'New note'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink/50 transition hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={onSubmit}>
          <label className="block text-xs font-bold uppercase tracking-[0.12em] text-ink/50" htmlFor="note-title">
            Title
          </label>
          <input
            id="note-title"
            autoFocus
            maxLength={120}
            value={draft.title}
            onChange={(event) => onChange({ ...draft, title: event.target.value })}
            placeholder="Give it a name"
            className="mt-2 h-12 w-full rounded-xl border border-ink/10 bg-white px-4 font-display text-lg font-semibold outline-none transition placeholder:text-ink/25 focus:border-teal-500"
          />
          <label className="mt-5 block text-xs font-bold uppercase tracking-[0.12em] text-ink/50" htmlFor="note-content">
            Your thought
          </label>
          <textarea
            id="note-content"
            maxLength={5000}
            value={draft.content}
            onChange={(event) => onChange({ ...draft, content: event.target.value })}
            placeholder="Write whatever is on your mind..."
            rows={5}
            className="mt-2 w-full resize-none rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-ink/25 focus:border-teal-500"
          />
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-[0.12em] text-ink/50">Categories</label>
              <span className="text-xs text-ink/35">{draft.categories.length} selected</span>
            </div>
            {selectableCategories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectableCategories.map((category) => {
                  const selected = draft.categories.includes(category);
                  return (
                    <button
                      type="button"
                      key={category}
                      onClick={() => toggleCategory(category)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition ${selected ? 'bg-teal-100 text-teal-950' : 'bg-white text-ink/50 hover:text-ink'}`}
                    >
                      {selected && <Check className="h-3 w-3 text-teal-700" />}
                      {category}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Hash className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
                <input
                  value={categoryInput}
                  onChange={(event) => setCategoryInput(event.target.value)}
                  onKeyDown={handleCategoryKeyDown}
                  placeholder="Add a new category"
                  maxLength={30}
                  disabled={draft.categories.length >= 10}
                  className="h-10 w-full rounded-xl border border-dashed border-ink/15 bg-transparent pl-9 pr-3 text-xs outline-none transition placeholder:text-ink/35 focus:border-ink/35 disabled:opacity-50"
                />
              </div>
              <button
                type="button"
                onClick={addCategory}
                disabled={draft.categories.length >= 10}
                className="flex h-10 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-ink/60 transition hover:text-ink disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-ink/10 pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-3 text-sm font-bold text-ink/50 transition hover:text-ink">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!draft.title.trim() || !draft.content.trim()}
              className="rounded-xl bg-teal-100 px-5 py-3 text-sm font-bold text-teal-950 transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-35"
            >
              {isEditing ? 'Save changes' : 'Save note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
