import appIcon from '../../icons/icon.png';

function getPages(user) {
  return ['Dashboard', 'Releases', 'Calendário', 'Campanhas', 'Definições'];
}

function Sidebar({ activePage, setActivePage, user }) {
  const pages = getPages(user);

  return (
    <aside className="rounded-3xl bg-white/100 p-4 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl bg-zinc-100 p-1.5 dark:bg-white/10">
          <img src={appIcon} alt="DistroManager" className="h-full w-full scale-[2.25] rounded-xl object-contain" />
        </div>
        <div>
          <h1 className="font-bold text-slate-900 dark:text-slate-100">DistroManager</h1>
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Music Release Manager</p>
        </div>
      </div>

      <nav className="mt-8 space-y-2 text-sm">
        {pages.map((page) => (
          <button
            key={page}
            className={`w-full rounded-full px-3 py-2 text-left transition hover:translate-y-0 ${
              activePage === page
                ? 'bg-zinc-300 text-zinc-900 shadow-[0_0_0_1px_rgba(39,39,42,0.08),0_8px_22px_rgba(39,39,42,0.10)] dark:bg-zinc-700 dark:text-zinc-50 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.10)]'
                : 'text-zinc-600 shadow-none hover:bg-zinc-100 hover:shadow-[0_0_0_1px_rgba(39,39,42,0.08)] dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]'
            }`}
            onClick={() => setActivePage(page)}
          >
            {page}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;


