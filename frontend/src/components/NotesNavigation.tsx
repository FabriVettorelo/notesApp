import { Archive, FileText, Inbox, LogOut, Plus } from 'lucide-react';
import type { NotesView } from '../lib/api';
import { getEmail } from '../lib/auth';

type NotesNavigationProps = {
  view: NotesView;
  activeCount: number;
  archivedCount: number;
  onViewChange: (view: NotesView) => void;
  onCreateNote: () => void;
  onLogout: () => void;
  mobile?: boolean;
};

function NavigationMenu({
  view,
  activeCount,
  archivedCount,
  onViewChange,
  onCreateNote,
  onLogout,
  mobile = false,
}: NotesNavigationProps) {
  const email = getEmail();
  const totalCount = activeCount + archivedCount;
  const navigationClass = mobile ? 'p-5' : 'flex h-full flex-col px-5 py-7';

  return (
    <div className={navigationClass}>
      {!mobile && (
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 rotate-[-6deg] items-center justify-center rounded-[6px] bg-yellow-100 text-lg font-bold text-ink shadow-[4px_4px_0_#ffd8cc]">
            n
          </div>
          <div>
            <p className="font-display text-xl font-bold tracking-[-0.06em] text-teal-950">
              <span className="text-ink/45">web</span>notepad
            </p>
            <p className="text-[10px] font-bold tracking-[0.2em] text-ink/40">save some paper!</p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onCreateNote}
        className={`${mobile ? '' : 'mt-12'} flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-100 px-4 py-3.5 text-sm font-bold text-teal-950 shadow-[0_8px_20px_rgba(29,35,33,0.08)] transition hover:-translate-y-0.5 hover:bg-teal-100`}
      >
        <Plus className="h-4 w-4" />
        New note
      </button>

      <nav className="mt-8 space-y-1" aria-label="Main navigation">
        <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/35">Workspace</p>
        <button
          type="button"
          onClick={() => onViewChange('all')}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${view === 'all' ? 'bg-[linear-gradient(110deg,#FFF8B8_0%,#FFE5D4_35%,#FFD8CC_70%,#FFB6A5_100%)] text-ink shadow-[0_4px_16px_rgba(29,35,33,0.06)]' : 'text-ink/55 hover:bg-white/60 hover:text-ink'}`}
        >
          <Inbox className="h-[17px] w-[17px]" />
          All notes
          <span className="ml-auto text-xs text-ink/35">{totalCount}</span>
        </button>
        <button
          type="button"
          onClick={() => onViewChange('active')}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${view === 'active' ? 'bg-yellow-100 text-ink shadow-[0_4px_16px_rgba(29,35,33,0.06)]' : 'text-ink/55 hover:bg-white/60 hover:text-ink'}`}
        >
          <FileText className="h-[17px] w-[17px]" />
          Active
          <span className="ml-auto text-xs text-ink/35">{activeCount}</span>
        </button>
        <button
          type="button"
          onClick={() => onViewChange('archived')}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${view === 'archived' ? 'bg-coral-200 text-ink shadow-[0_4px_16px_rgba(29,35,33,0.06)]' : 'text-ink/55 hover:bg-white/60 hover:text-ink'}`}
        >
          <Archive className="h-[17px] w-[17px]" />
          Archive
          <span className="ml-auto text-xs text-ink/35">{archivedCount}</span>
        </button>
      </nav>

      <div className={`${mobile ? 'mt-8' : 'mt-auto'} border-t border-ink/10 pt-5`}>
        {email && (
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-coral-200 text-xs font-bold text-coral-950">
              {email.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{email}</p>
              <p className="truncate text-xs text-ink/45">Personal workspace</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-ink/50 transition hover:bg-white/60 hover:text-ink"
        >
          <LogOut className="h-[17px] w-[17px]" />
          Log out
        </button>
      </div>
    </div>
  );
}

export function NotesNavigation(props: NotesNavigationProps) {
  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-ink/10 lg:flex">
      <NavigationMenu {...props} />
    </aside>
  );
}

export function MobileNavigation(props: NotesNavigationProps) {
  return <NavigationMenu {...props} mobile />;
}
