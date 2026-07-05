import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import ReleaseCard from './ReleaseCard.jsx';

const weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];

const releaseStyles = {
  high: 'from-pink-600/90 to-fuchsia-300 text-white dark:from-pink-700/50 dark:to-fuchsia-500/25 dark:text-white',
  medium: 'from-orange-500/90 to-amber-400 text-white dark:from-orange-700/55 dark:to-yellow-500/35 dark:text-white',
  low: 'from-blue-600/85 to-cyan-300 text-white dark:from-blue-700/45 dark:to-cyan-500/20 dark:text-white'
};

function getReleaseStyle(priority) {
  return releaseStyles[priority] || releaseStyles.medium;
}

function getMonthDays(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const totalDays = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;

  return [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: totalDays }, (_, index) => new Date(year, month, index + 1))
  ];
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function CalendarPreview({ releases, onUpdate }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedReleaseId, setSelectedReleaseId] = useState(null);
  const [isClosing, setIsClosing] = useState(false);

  const days = useMemo(() => getMonthDays(currentMonth), [currentMonth]);
  const selectedRelease = releases.find((release) => release.id === selectedReleaseId);
  const releasesByDate = useMemo(() => {
    return releases.reduce((items, release) => {
      const key = release.release_date ? release.release_date.slice(0, 10) : null;
      if (!key) return items;
      return { ...items, [key]: [...(items[key] || []), release] };
    }, {});
  }, [releases]);

  function changeMonth(value) {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + value, 1));
  }

  function openRelease(id) {
    setIsClosing(false);
    setSelectedReleaseId(id);
  }

  function closeRelease() {
    setIsClosing(true);
    setTimeout(() => {
      setSelectedReleaseId(null);
      setIsClosing(false);
    }, 160);
  }

  return (
    <section className="relative overflow-hidden rounded-3xl bg-white/100 p-4 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl sm:p-5 dark:bg-[#1c1c1e]/90 dark:shadow-none">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-bold text-zinc-950 dark:text-zinc-100">Calendário</h2>
        <div className="flex items-center gap-2">
          <button
            className="rounded-full bg-zinc-100 p-1.5 text-zinc-600 hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-300 dark:hover:bg-white/15"
            onClick={() => changeMonth(-1)}
            type="button"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="w-32 text-center text-sm font-semibold capitalize text-zinc-700 dark:text-zinc-200">
            {currentMonth.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })}
          </span>
          <button
            className="rounded-full bg-zinc-100 p-1.5 text-zinc-600 hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-300 dark:hover:bg-white/15"
            onClick={() => changeMonth(1)}
            type="button"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-zinc-500 sm:gap-2 sm:text-xs dark:text-zinc-400">
        {weekDays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-2">
        {days.map((day, index) => {
          const key = day ? formatDate(day) : `empty-${index}`;
          const dayReleases = day ? releasesByDate[key] || [] : [];

          return (
            <div
              key={key}
              className={`min-h-14 rounded-2xl p-1 text-xs transition sm:min-h-20 sm:p-2 sm:text-sm ${
                day
                  ? 'bg-zinc-100/70 hover:bg-zinc-200 dark:bg-white/10 dark:hover:bg-white/10'
                  : 'bg-transparent'
              }`}
            >
              {day && (
                <>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">{day.getDate()}</span>
                  <div className="mt-1 space-y-1 sm:mt-2">
                    {dayReleases.slice(0, 2).map((release) => (
                      <button
                        key={release.id}
                        className={`no-button-lift sf-chip flex w-full min-w-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r px-2 py-1.5 text-left transition ${getReleaseStyle(release.priority)}`}
                        onClick={() => openRelease(release.id)}
                        type="button"
                      >
                        <span className="truncate">{release.title}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {selectedRelease && (
        <div className={`${isClosing ? 'calendar-modal-out' : 'calendar-modal-in'} absolute inset-0 z-30 flex items-center justify-center rounded-3xl bg-white/25 p-4 backdrop-blur-md dark:bg-black/25`}>
          <div className="w-full max-w-sm drop-shadow-[0_24px_70px_rgba(0,0,0,0.18)]">
            <div className="mb-3 flex justify-end">
              <button
                className="rounded-full bg-white p-2 text-zinc-700 shadow-sm dark:bg-[#1c1c1e] dark:text-zinc-200"
                onClick={closeRelease}
                aria-label="Fechar release"
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <ReleaseCard release={selectedRelease} onUpdate={onUpdate} />
          </div>
        </div>
      )}
    </section>
  );
}

export default CalendarPreview;





