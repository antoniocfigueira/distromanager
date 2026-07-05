import { LogOut, Moon, Sun, User } from 'lucide-react';
import { useState } from 'react';


function Header({ isDarkMode, setIsDarkMode, onLogout, user }) {
  const [showAccount, setShowAccount] = useState(false);

  return (
    <header className="relative z-40 rounded-3xl bg-white/100 p-4 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl sm:p-5 dark:bg-[#1c1c1e]/90 dark:shadow-none">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">1.0</p>
          <h2 className="mt-2 text-xl font-bold text-zinc-950 sm:text-2xl dark:text-zinc-100">
            Gestor de Lançamentos de Música
          </h2>
          <p className="mt-1 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
            Releases, Calendário, Campanhas e Chat Bot.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 shadow-sm transition hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
            onClick={() => setIsDarkMode((current) => !current)}
            aria-label="Alternar tema"
          >
            {isDarkMode ? <Sun size={18} strokeWidth={1.9} /> : <Moon size={18} strokeWidth={1.9} />}
          </button>

          <div className="relative">
            <button
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-zinc-100 px-3 text-sm font-bold text-zinc-700 shadow-sm transition hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
              onClick={() => setShowAccount((current) => !current)}
            >
              <User size={16} strokeWidth={1.9} />
              {user?.role || 'user'}
            </button>

            {showAccount && (
              <div className="absolute right-0 z-50 mt-2 w-44 rounded-2xl bg-white/95 p-2 shadow-[0_18px_45px_rgba(0,0,0,0.16)] backdrop-blur-xl dark:bg-[#2c2c2e]/95">
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{user?.name || 'User'}</p>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{user?.email}</p>

                </div>

                <button
                  className="mt-2 flex w-full items-center gap-2 rounded-full px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/15"
                  onClick={onLogout}
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;



