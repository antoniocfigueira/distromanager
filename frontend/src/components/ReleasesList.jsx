import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import ReleaseCard from './ReleaseCard.jsx';

const initialForm = {
  title: '',
  artist: '',
  type: 'single',
  release_date: '',
  genre: '',
  priority: 'medium',
  status: 'draft'
};

function ReleasesList({ releases, onUpdate, onCreate, onDelete, title = 'Releases recentes' }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submitForm(event) {
    event.preventDefault();
    await onCreate(form);
    setForm(initialForm);
    setShowForm(false);
  }

  return (
    <section className="relative overflow-visible rounded-3xl bg-white/100 p-5 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-zinc-950 dark:text-zinc-100">{title}</h2>
        <button
          className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-2 text-sm font-bold text-zinc-700 shadow-sm hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
          onClick={() => setShowForm(true)}
          type="button"
        >
          <Plus size={15} />
          Novo
        </button>
      </div>

      <div className="grid max-h-[480px] gap-3 overflow-y-auto overflow-x-visible px-1 py-2 sm:grid-cols-2 xl:grid-cols-3">
        {releases.map((release) => (
          <ReleaseCard key={release.id} release={release} onUpdate={onUpdate} onDelete={onDelete} />
        ))}
      </div>

      {showForm && (
        <div className="absolute inset-0 z-30 flex items-center justify-center rounded-3xl bg-white/35 p-4 backdrop-blur-md dark:bg-black/25">
          <form className="w-full max-w-lg rounded-3xl bg-white/95 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.18)] dark:bg-[#1c1c1e]/95" onSubmit={submitForm}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-100">Novo release</h3>
              <button
                className="rounded-full bg-zinc-100 p-2 text-zinc-700 hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
                onClick={() => setShowForm(false)}
                type="button"
                aria-label="Fechar"
              >
                <X size={17} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" placeholder="Título" value={form.title} onChange={(event) => updateForm('title', event.target.value)} required />
              <input className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" placeholder="Artista" value={form.artist} onChange={(event) => updateForm('artist', event.target.value)} required />
              <select className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.type} onChange={(event) => updateForm('type', event.target.value)}>
                <option value="single">single</option>
                <option value="ep">ep</option>
                <option value="album">album</option>
              </select>
              <input className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" type="date" value={form.release_date} onChange={(event) => updateForm('release_date', event.target.value)} required />
              <input className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" placeholder="Género" value={form.genre} onChange={(event) => updateForm('genre', event.target.value)} />
              <select className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.priority} onChange={(event) => updateForm('priority', event.target.value)}>
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
              </select>
              <select className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10 sm:col-span-2" value={form.status} onChange={(event) => updateForm('status', event.target.value)}>
                <option value="draft">draft</option>
                <option value="pending">pending</option>
                <option value="published">published</option>
              </select>
            </div>

            <button className="mt-4 w-full rounded-full bg-[#007aff] px-4 py-3 text-sm font-bold text-white shadow-[0_12px_30px_rgba(0,122,255,0.28)] hover:bg-[#0a84ff]">
              Criar release
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default ReleasesList;


