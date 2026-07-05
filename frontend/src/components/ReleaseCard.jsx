import { useState } from 'react';
import { Calendar, CircleCheck, Music2, Pencil, Tag, Trash2 } from 'lucide-react';

const priorityStyles = {
  high: {
    card: 'bg-gradient-to-b from-pink-600/90 to-fuchsia-300 dark:from-pink-700/50 dark:to-fuchsia-500/25'
  },
  medium: {
    card: 'bg-gradient-to-b from-orange-500/85 to-yellow-300 dark:from-orange-700/45 dark:to-yellow-500/20'
  },
  low: {
    card: 'bg-gradient-to-b from-blue-600/85 to-cyan-300 dark:from-blue-700/45 dark:to-cyan-500/20'
  }
};

function getDateValue(date) {
  return date ? date.slice(0, 10) : '';
}

function formatReleaseDate(date) {
  if (!date) return '';
  return date.slice(0, 10).split('-').reverse().join('/');
}

function ReleaseCard({ release, onUpdate, onDelete }) {
  const priority = priorityStyles[release.priority] || priorityStyles.medium;
  const details = [
    { icon: Music2, value: release.type },
    { icon: CircleCheck, value: release.status },
    { icon: Calendar, value: formatReleaseDate(release.release_date) },
    { icon: Tag, value: release.genre || 'Sem género' }
  ];
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    title: release.title,
    release_date: getDateValue(release.release_date),
    priority: release.priority || 'medium',
    status: release.status || 'draft'
  });

  async function saveRelease() {
    await onUpdate(release.id, form);
    setIsEditing(false);
  }

  async function deleteRelease() {
    const confirmed = window.confirm('Apagar este release?');
    if (!confirmed || !onDelete) return;
    await onDelete(release.id);
  }

  if (isEditing) {
    return (
      <article className={`relative z-10 rounded-3xl p-4 shadow-[0_18px_45px_rgba(0,0,0,0.10)] dark:shadow-none ${priority.card}`}>
        <div className="grid gap-3">
          <input
            className="rounded-2xl bg-white/100 px-3 py-2 text-sm font-semibold text-zinc-950 outline-none backdrop-blur focus:shadow-[0_0_0_3px_rgba(0,122,255,0.18)] dark:bg-white/10 dark:text-zinc-100"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
          <input
            type="date"
            className="rounded-2xl bg-white/100 px-3 py-2 text-sm font-semibold text-zinc-950 outline-none backdrop-blur focus:shadow-[0_0_0_3px_rgba(0,122,255,0.18)] dark:bg-white/10 dark:text-zinc-100"
            value={form.release_date}
            onChange={(event) => setForm({ ...form, release_date: event.target.value })}
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              className="rounded-2xl bg-white/100 px-3 py-2 text-sm font-semibold text-zinc-950 outline-none backdrop-blur focus:shadow-[0_0_0_3px_rgba(0,122,255,0.18)] dark:bg-white/10 dark:text-zinc-100"
              value={form.priority}
              onChange={(event) => setForm({ ...form, priority: event.target.value })}
            >
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Alta</option>
            </select>
            <select
              className="rounded-2xl bg-white/100 px-3 py-2 text-sm font-semibold text-zinc-950 outline-none backdrop-blur focus:shadow-[0_0_0_3px_rgba(0,122,255,0.18)] dark:bg-white/10 dark:text-zinc-100"
              value={form.status}
              onChange={(event) => setForm({ ...form, status: event.target.value })}
            >
              <option value="draft">Draft</option>
              <option value="pending">Pendente</option>
              <option value="published">Publicado</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              className="rounded-full bg-zinc-950 px-3 py-2 text-sm font-bold text-white shadow-sm hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
              onClick={saveRelease}
            >
              Guardar
            </button>
            <button
              className="rounded-full bg-white/75 px-3 py-2 text-sm font-bold text-zinc-700 shadow-sm backdrop-blur hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
              onClick={() => setIsEditing(false)}
            >
              Cancelar
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`group relative z-0 overflow-hidden rounded-3xl p-4 shadow-[0_8px_24px_rgba(0,0,0,0.05)] transition hover:z-20 hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(0,0,0,0.07)] dark:shadow-none ${priority.card}`}>
      <div className="pointer-events-none absolute inset-0 rounded-3xl bg-white/0 opacity-0 transition duration-200 group-hover:bg-white/25 group-hover:opacity-100 dark:group-hover:bg-white/10" />

      <div className="relative z-10 flex items-start gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold leading-tight text-white">{release.title}</h3>
          <p className="mt-0.5 truncate text-sm font-bold text-white">{release.artist}</p>
        </div>
      </div>

      <div className="relative z-10 mt-3 grid grid-cols-2 gap-1.5 text-zinc-800 dark:text-zinc-100">
        {details.map((detail) => {
          const Icon = detail.icon;

          return (
            <span key={detail.value} className="sf-chip flex min-w-0 items-center gap-1.5 rounded-2xl bg-white/75 px-2 py-2 shadow-[0_0_0_1px_rgba(255,255,255,0.35)] backdrop-blur dark:bg-white/15 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
              <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-300" strokeWidth={1.75} />
              <span className="truncate">{detail.value}</span>
            </span>
          );
        })}
      </div>

      <div className="relative z-10 mt-3 flex gap-2">
        <button
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-zinc-700 shadow-sm backdrop-blur transition hover:bg-white/45 hover:shadow-md dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
          onClick={() => setIsEditing(true)}
          aria-label="Editar release"
          type="button"
        >
          <Pencil className="h-4 w-4" strokeWidth={1.9} />
        </button>
        <button
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-zinc-700 shadow-sm backdrop-blur transition hover:bg-white/45 hover:shadow-md dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
          onClick={deleteRelease}
          aria-label="Apagar release"
          type="button"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.9} />
        </button>
      </div>
    </article>
  );
}

export default ReleaseCard;














