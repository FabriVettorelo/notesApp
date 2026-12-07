import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CirclePlus, Hash, LayoutGrid, Menu, Search, Sparkles, X } from 'lucide-react';
import { MobileNavigation, NotesNavigation } from '../components/NotesNavigation';
import { NoteCard } from '../components/NoteCard';
import { NoteComposer } from '../components/NoteComposer';
import { DeleteNoteDialog } from '../components/DeleteNoteDialog';
import * as api from '../lib/api';
import { AuthError } from '../lib/api';
import type { NotesView } from '../lib/api';
import type { Note, NoteDraft } from '../types';

const EMPTY_DRAFT: NoteDraft = { title: '', content: '', categories: [] };
const ALL_CATEGORIES = 'All notes';

const today = new Date().toLocaleDateString(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

type NotesAppProps = {
  onLogout: () => void;
};

export function NotesApp({ onLogout }: NotesAppProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<NotesView>('all');
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [draft, setDraft] = useState<NoteDraft>(EMPTY_DRAFT);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState(false);

  function handleError(err: unknown) {
    if (err instanceof AuthError) {
      onLogout();
      return;
    }
    setError((err as Error).message);
  }

  useEffect(() => {
    api
      .fetchNotes('all')
      .then(setNotes)
      .catch(handleError)
      .finally(() => setIsLoading(false));
  }, []);

  const allCategories = useMemo(
    () => Array.from(new Set(notes.flatMap((note) => note.tags.map((tag) => tag.name)))).sort(),
    [notes],
  );

  const visibleNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesView = view === 'all' || (view === 'archived' ? note.archived : !note.archived);
      const matchesCategory =
        selectedCategory === ALL_CATEGORIES || note.tags.some((tag) => tag.name === selectedCategory);
      const matchesQuery =
        !query || note.title.toLowerCase().includes(query) || note.content.toLowerCase().includes(query);
      return matchesView && matchesCategory && matchesQuery;
    });
  }, [notes, view, selectedCategory, searchQuery]);

  const activeCount = notes.filter((note) => !note.archived).length;
  const archivedCount = notes.filter((note) => note.archived).length;

  function openComposer(note?: Note) {
    setIsMobileNavigationOpen(false);
    setEditingNote(note ?? null);
    setDraft(
      note
        ? { title: note.title, content: note.content, categories: note.tags.map((tag) => tag.name) }
        : EMPTY_DRAFT,
    );
    setIsComposerOpen(true);
  }

  function closeComposer() {
    setIsComposerOpen(false);
    setEditingNote(null);
  }

  function handleViewChange(nextView: NotesView) {
    setView(nextView);
    setSelectedCategory(ALL_CATEGORIES);
    setIsMobileNavigationOpen(false);
  }

  async function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.title.trim();
    const content = draft.content.trim();
    if (!title || !content) return;

    try {
      if (editingNote) {
        const updated = await api.updateNote(editingNote.id, { title, content, categories: draft.categories });
        setNotes((current) => current.map((note) => (note.id === updated.id ? updated : note)));
      } else {
        const created = await api.createNote({ title, content, categories: draft.categories });
        setNotes((current) => [created, ...current]);
        setView('active');
      }
      closeComposer();
    } catch (err) {
      handleError(err);
    }
  }

  async function toggleArchive(note: Note) {
    try {
      const updated = note.archived ? await api.unarchiveNote(note.id) : await api.archiveNote(note.id);
      setNotes((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      handleError(err);
    }
  }

  async function confirmDelete() {
    if (!noteToDelete) return;
    try {
      await api.deleteNote(noteToDelete.id);
      setNotes((current) => current.filter((note) => note.id !== noteToDelete.id));
      setNoteToDelete(null);
    } catch (err) {
      handleError(err);
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="pointer-events-none fixed inset-0 opacity-[0.035] [background-image:radial-gradient(#1d2321_0.6px,transparent_0.6px)] [background-size:14px_14px]" />
      <div className="mx-auto flex h-screen max-w-[1600px]">
        <NotesNavigation
          view={view}
          activeCount={activeCount}
          archivedCount={archivedCount}
          onViewChange={handleViewChange}
          onCreateNote={() => openComposer()}
          onLogout={onLogout}
        />

        <main className="relative min-h-0 min-w-0 flex-1 overflow-y-auto px-5 pb-12 sm:px-8 lg:px-12 lg:py-7">
          <header className="sticky top-0 z-40 flex items-center justify-between border-b border-ink/10 bg-canvas py-4 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 rotate-[-6deg] items-center justify-center rounded-[5px] bg-yellow-100 font-bold text-ink shadow-[3px_3px_0_#ffd8cc]">
                n
              </div>
              <span className="font-display text-lg font-bold tracking-[-0.06em] text-teal-950">
                <span className="text-ink/45">web</span>notepad
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileNavigationOpen((open) => !open)}
              aria-label={isMobileNavigationOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileNavigationOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-950 transition hover:bg-teal-100"
            >
              {isMobileNavigationOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div
              aria-hidden={!isMobileNavigationOpen}
              className={`absolute left-0 right-0 top-full border-b border-ink/10 bg-canvas shadow-[0_16px_30px_rgba(29,35,33,0.08)] transition-[opacity,transform,visibility] duration-300 ease-out ${isMobileNavigationOpen ? 'visible translate-y-0 opacity-100' : 'invisible pointer-events-none -translate-y-2 opacity-0'}`}
            >
              <MobileNavigation
                view={view}
                activeCount={activeCount}
                archivedCount={archivedCount}
                onViewChange={handleViewChange}
                onCreateNote={() => openComposer()}
                onLogout={onLogout}
              />
            </div>
          </header>

          <div className="mx-auto max-w-[1180px]">
            <section className="flex flex-col justify-between gap-6 pb-8 pt-9 sm:flex-row sm:items-end lg:pb-10 lg:pt-12">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-teal-950">
                  <Sparkles className="h-3.5 w-3.5 text-teal-700" />
                  {today}
                </div>
                <h1 className="max-w-[600px] font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[0.98] tracking-[-0.075em] text-ink">
                  Make room for
                  <span className="relative ml-2 inline-block">
                    good ideas.
                    <span className="absolute -bottom-1 left-0 h-2 w-full -rotate-2 rounded-full bg-coral-300/70" />
                  </span>
                </h1>
                <p className="mt-5 max-w-[480px] text-[15px] leading-7 text-ink/55">
                  A calm place to collect what matters, keep the signal, and let the rest go.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openComposer()}
                className="hidden shrink-0 items-center gap-2 rounded-2xl bg-teal-100 px-5 py-3.5 text-sm font-bold text-teal-950 shadow-[0_8px_20px_rgba(29,35,33,0.08)] transition hover:-translate-y-0.5 hover:bg-teal-100 sm:flex"
              >
                <CirclePlus className="h-[18px] w-[18px] text-teal-700" />
                Create a note
              </button>
            </section>

            <section>
              <div className="flex flex-col justify-between gap-4 border-b border-ink/10 pb-5 lg:flex-row lg:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ink shadow-sm">
                    <LayoutGrid className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-[-0.04em]">
                      {view === 'all' ? 'All notes' : view === 'active' ? 'Your notes' : 'The archive'}
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-ink/45">
                      {visibleNotes.length} {visibleNotes.length === 1 ? 'note' : 'notes'} showing
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1 sm:w-[210px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
                    <input
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search notes"
                      aria-label="Search notes"
                      className="h-10 w-full rounded-xl border border-ink/10 bg-white/60 pl-10 pr-4 text-sm outline-none transition placeholder:text-ink/35 focus:border-ink/30 focus:bg-white"
                    />
                  </div>
                  <div className="relative inline-flex rounded-xl border border-ink/10 bg-white/50 p-1">
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-1 top-1 rounded-lg shadow-sm transition-[left,width,background] duration-300 ease-out ${view === 'all' ? 'left-1 w-[42px] bg-[linear-gradient(110deg,#FFF8B8_0%,#FFE5D4_35%,#FFD8CC_70%,#FFB6A5_100%)]' : view === 'active' ? 'left-[46px] w-[58px] bg-[linear-gradient(110deg,#FFF8B8_0%,#FFF1B5_100%)]' : 'left-[104px] w-[76px] bg-[linear-gradient(110deg,#FFD8CC_0%,#FFB6A5_100%)]'}`}
                    />
                    <div className="relative grid grid-cols-[42px_58px_76px]">
                      <button
                        type="button"
                        onClick={() => setView('all')}
                        className={`relative z-10 flex w-full items-center justify-center rounded-lg px-1 py-2 text-xs font-bold transition ${view === 'all' ? 'text-ink' : 'text-ink/45 hover:text-ink'}`}
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => setView('active')}
                        className={`relative z-10 flex w-full items-center justify-center rounded-lg px-1 py-2 text-xs font-bold transition ${view === 'active' ? 'text-ink' : 'text-ink/45 hover:text-ink'}`}
                      >
                        Active
                      </button>
                      <button
                        type="button"
                        onClick={() => setView('archived')}
                        className={`relative z-10 flex w-full items-center justify-center rounded-lg px-1 py-2 text-xs font-bold transition ${view === 'archived' ? 'text-ink' : 'text-ink/45 hover:text-ink'}`}
                      >
                        Archived
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {allCategories.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <span className="mr-1 flex shrink-0 items-center gap-1.5 text-xs font-bold text-ink/40">
                    <Hash className="h-3.5 w-3.5" /> Filter
                  </span>
                  {[ALL_CATEGORIES, ...allCategories].map((category) => (
                    <button
                      type="button"
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${selectedCategory === category ? 'bg-teal-100 text-teal-950' : 'border border-ink/10 bg-white/55 text-ink/50 hover:border-ink/25 hover:text-ink'}`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}

              {error && (
                <div className="mt-5 rounded-xl border border-coral-300 bg-coral-100 px-4 py-3 text-sm font-medium text-coral-950">
                  {error}
                </div>
              )}

              {isLoading ? (
                <div className="flex min-h-[300px] items-center justify-center text-sm font-medium text-ink/45">
                  Loading notes...
                </div>
              ) : visibleNotes.length ? (
                <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {visibleNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onEdit={() => openComposer(note)}
                      onDelete={() => setNoteToDelete(note)}
                      onToggleArchive={() => toggleArchive(note)}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-5 flex min-h-[300px] flex-col items-center justify-center rounded-[24px] border border-dashed border-ink/15 bg-white/30 px-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-ink">
                    <Search className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold tracking-[-0.04em]">Nothing here yet</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-ink/50">
                    Try another search or filter, or create your first note to get started.
                  </p>
                  {(searchQuery || selectedCategory !== ALL_CATEGORIES) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory(ALL_CATEGORIES);
                      }}
                      className="mt-5 text-sm font-bold text-ink underline decoration-lime-500 decoration-2 underline-offset-4"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {isComposerOpen && (
        <NoteComposer
          draft={draft}
          isEditing={Boolean(editingNote)}
          allCategories={allCategories}
          onChange={setDraft}
          onSubmit={saveNote}
          onClose={closeComposer}
        />
      )}

      {noteToDelete && (
        <DeleteNoteDialog note={noteToDelete} onCancel={() => setNoteToDelete(null)} onConfirm={confirmDelete} />
      )}
    </div>
  );
}
