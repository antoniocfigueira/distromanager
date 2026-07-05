import { Calendar, Check, ChevronLeft, ChevronRight, Folder, Music2, Pencil, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';

const pageSize = 6;

const priorityLabels = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa'
};

const folderStyles = [
  'from-cyan-600/85 to-blue-300 dark:from-cyan-700/45 dark:to-blue-500/20',
  'from-orange-500/85 to-yellow-300 dark:from-orange-700/45 dark:to-yellow-500/20',
  'from-teal-600/85 to-emerald-300 dark:from-teal-700/45 dark:to-emerald-500/20',
  'from-red-600/85 to-red-300 dark:from-red-700/45 dark:to-red-500/20'
];

function formatDate(date) {
  if (!date) return '-';
  return date.slice(0, 10).split('-').reverse().join('/');
}

function getDateValue(date) {
  return date ? date.slice(0, 10) : '';
}

function getUniqueValues(releases, field) {
  return [...new Set(releases.map((release) => release[field]).filter(Boolean))].sort();
}

function getArtistFolders(releases) {
  const folders = releases.reduce((items, release) => {
    const name = release.artist || 'Sem artista';

    return {
      ...items,
      [name]: [...(items[name] || []), release]
    };
  }, {});

  return Object.entries(folders)
    .map(([artist, artistReleases]) => ({
      artist,
      releases: artistReleases,
      nextDate: [...artistReleases].sort((first, second) =>
        (first.release_date || '').localeCompare(second.release_date || '')
      )[0]?.release_date
    }))
    .sort((first, second) => first.artist.localeCompare(second.artist));
}

function sortReleases(releases, sortField) {
  return [...releases].sort((first, second) => {
    if (sortField === 'recent') return second.id - first.id;
    if (sortField === 'date') return (first.release_date || '').localeCompare(second.release_date || '');
    if (sortField === 'priority') {
      return ({ high: 3, medium: 2, low: 1 }[second.priority] || 0) - ({ high: 3, medium: 2, low: 1 }[first.priority] || 0);
    }

    return (first.title || '').localeCompare(second.title || '');
  });
}

function ReleasesTable({ releases, onUpdate, onDelete, user }) {
  const [selectedArtist, setSelectedArtist] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [typeFilter, setTypeFilter] = useState('todos');
  const [genreFilter, setGenreFilter] = useState('todos');
  const [sortField, setSortField] = useState('recent');
  const [page, setPage] = useState(1);

  const genres = useMemo(() => getUniqueValues(releases, 'genre'), [releases]);
  const folders = useMemo(() => getArtistFolders(releases), [releases]);
  const isAdmin = user?.role === 'admin';

  const selectedReleases = useMemo(() => {
    const artistReleases = selectedArtist === 'all'
      ? releases
      : releases.filter((release) => release.artist === selectedArtist);

    const filtered = artistReleases.filter((release) => {
      const text = `${release.title} ${release.artist} ${release.genre} ${release.type} ${release.status}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'todos' || release.status === statusFilter;
      const matchesType = typeFilter === 'todos' || release.type === typeFilter;
      const matchesGenre = genreFilter === 'todos' || release.genre === genreFilter;

      return matchesSearch && matchesStatus && matchesType && matchesGenre;
    });

    return sortReleases(filtered, sortField);
  }, [releases, selectedArtist, search, statusFilter, typeFilter, genreFilter, sortField]);

  const totalPages = Math.max(1, Math.ceil(selectedReleases.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleReleases = selectedReleases.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function chooseArtist(artist) {
    setSelectedArtist(artist);
    setPage(1);
  }

  function startEdit(release) {
    setEditingId(release.id);
    setForm({
      title: release.title || '',
      artist: release.artist || '',
      type: release.type || 'single',
      release_date: getDateValue(release.release_date),
      genre: release.genre || '',
      distributor: release.distributor || '',
      priority: release.priority || 'medium',
      status: release.status || 'draft',
      notes: release.notes || ''
    });
  }

  async function saveEdit(id) {
    await onUpdate(id, form);
    setEditingId(null);
    setForm({});
  }

  async function deleteItem(id) {
    const confirmed = window.confirm('Apagar este release?');
    if (!confirmed) return;
    await onDelete(id);
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-white/100 p-5 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Releases</p>
            <h2 className="mt-1 text-xl font-bold text-zinc-950 dark:text-zinc-100">Biblioteca por artista</h2>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 xl:flex">
            <div className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 shadow-sm dark:bg-white/10">
              <Search size={16} strokeWidth={1.9} className="text-zinc-400" />
              <input
                className="min-w-0 bg-transparent text-sm font-semibold text-zinc-950 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
                placeholder="Pesquisar"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select className="rounded-full bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm outline-none dark:bg-white/10 dark:text-zinc-100" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
              <option value="todos">Estados</option>
              <option value="draft">draft</option>
              <option value="pending">pending</option>
              <option value="published">published</option>
              <option value="cancelled">cancelled</option>
            </select>

            <select className="rounded-full bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm outline-none dark:bg-white/10 dark:text-zinc-100" value={typeFilter} onChange={(event) => { setTypeFilter(event.target.value); setPage(1); }}>
              <option value="todos">Tipos</option>
              <option value="single">single</option>
              <option value="ep">ep</option>
              <option value="album">album</option>
            </select>

            <select className="rounded-full bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm outline-none dark:bg-white/10 dark:text-zinc-100" value={genreFilter} onChange={(event) => { setGenreFilter(event.target.value); setPage(1); }}>
              <option value="todos">Géneros</option>
              {genres.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>

            <select className="rounded-full bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm outline-none dark:bg-white/10 dark:text-zinc-100" value={sortField} onChange={(event) => { setSortField(event.target.value); setPage(1); }}>
              <option value="recent">Mais recentes</option>
              <option value="date">Data</option>
              <option value="priority">Prioridade</option>
              <option value="title">Título</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-5">
        {isAdmin && (
          <button
            className={`rounded-2xl bg-white/100 p-3 text-left shadow-[0_14px_40px_rgba(0,0,0,0.06)] transition hover:-translate-y-1 hover:shadow-[0_20px_55px_rgba(0,0,0,0.10)] dark:bg-[#1c1c1e]/90 dark:shadow-none ${
              selectedArtist === 'all' ? 'ring-2 ring-zinc-200 dark:ring-white/10' : ''
            }`}
            onClick={() => chooseArtist('all')}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="rounded-xl bg-white/65 p-1.5 text-[#007aff] shadow-sm backdrop-blur dark:bg-white/10">
                <Folder size={17} strokeWidth={1.9} />
              </div>
              <span className="rounded-full bg-white/65 px-2 py-0.5 text-[10px] font-bold text-zinc-700 shadow-sm backdrop-blur dark:bg-white/10 dark:text-zinc-200">
                {releases.length}
              </span>
            </div>
            <h3 className="mt-2.5 text-sm font-bold text-zinc-950 dark:text-zinc-100">Todos os artistas</h3>
            <p className="mt-0.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Visão geral</p>
          </button>
        )}

        {folders.map((folder, index) => (
          <button
            key={folder.artist}
            className={`rounded-2xl bg-gradient-to-b p-3 text-left shadow-[0_14px_40px_rgba(0,0,0,0.06)] transition hover:-translate-y-1 hover:shadow-[0_20px_55px_rgba(0,0,0,0.10)] dark:shadow-none ${folderStyles[index % folderStyles.length]}`}
            onClick={() => chooseArtist(folder.artist)}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="rounded-xl bg-white/65 p-1.5 text-zinc-700 shadow-sm backdrop-blur dark:bg-white/10 dark:text-zinc-200">
                <Folder size={17} strokeWidth={1.9} />
              </div>
              <span className="rounded-full bg-white/65 px-2 py-0.5 text-[10px] font-bold text-zinc-700 shadow-sm backdrop-blur dark:bg-white/10 dark:text-zinc-200">
                {folder.releases.length}
              </span>
            </div>
            <h3 className="mt-2.5 truncate text-sm font-bold text-white">{folder.artist}</h3>
            <p className="mt-0.5 text-xs font-semibold text-white/90">
              Próximo: {formatDate(folder.nextDate)}
            </p>
          </button>
        ))}
      </div>

      <div className="rounded-3xl bg-white/100 p-4 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-bold text-zinc-950 dark:text-zinc-100">
              {selectedArtist === 'all' ? 'Todos os releases' : selectedArtist}
            </h3>
            <p className="mt-0.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {selectedReleases.length} releases encontrados
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 shadow-sm disabled:opacity-40 dark:bg-white/10 dark:text-zinc-200"
              disabled={currentPage === 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              <ChevronLeft size={16} strokeWidth={1.9} />
            </button>
            <span>Página {currentPage} / {totalPages}</span>
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 shadow-sm disabled:opacity-40 dark:bg-white/10 dark:text-zinc-200"
              disabled={currentPage === totalPages}
              onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            >
              <ChevronRight size={16} strokeWidth={1.9} />
            </button>
          </div>
        </div>

        <div className="max-h-[560px] space-y-3 overflow-y-auto pr-1">
          {visibleReleases.map((release) => {
            const isEditing = editingId === release.id;

            return (
              <article key={release.id} className="rounded-3xl bg-zinc-100/70 p-4 shadow-sm dark:bg-white/10">
                {isEditing ? (
                  <div className="grid gap-3 lg:grid-cols-2">
                    <input className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.title} onChange={(event) => updateForm('title', event.target.value)} />
                    <input className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.artist} onChange={(event) => updateForm('artist', event.target.value)} />
                    <select className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.type} onChange={(event) => updateForm('type', event.target.value)}>
                      <option value="single">single</option>
                      <option value="ep">ep</option>
                      <option value="album">album</option>
                    </select>
                    <input type="date" className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.release_date} onChange={(event) => updateForm('release_date', event.target.value)} />
                    <input className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.genre} onChange={(event) => updateForm('genre', event.target.value)} />
                    <select className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.priority} onChange={(event) => updateForm('priority', event.target.value)}>
                      <option value="low">Baixa</option>
                      <option value="medium">Média</option>
                      <option value="high">Alta</option>
                    </select>
                    <select className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10" value={form.status} onChange={(event) => updateForm('status', event.target.value)}>
                      <option value="draft">draft</option>
                      <option value="pending">pending</option>
                      <option value="published">published</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                    <div className="flex gap-2">
                      <button className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#007aff] px-3 py-2 text-sm font-bold text-white shadow-sm" onClick={() => saveEdit(release.id)}>
                        <Check size={15} strokeWidth={1.9} />
                        Guardar
                      </button>
                      <button className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2 text-sm font-bold text-zinc-700 shadow-sm dark:bg-white/10 dark:text-zinc-200" onClick={() => setEditingId(null)}>
                        <X size={15} strokeWidth={1.9} />
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-[170px_82px_minmax(420px,1fr)_92px] lg:items-center">
                    <div className="min-w-0">
                      <h4 className="truncate text-base font-bold text-zinc-950 dark:text-zinc-100">{release.title}</h4>
                      <p className="mt-0.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{release.artist}</p>
                    </div>

                    <span className="sf-chip w-fit justify-self-start rounded-full bg-white/70 px-2.5 py-1 text-zinc-700 shadow-sm backdrop-blur dark:bg-white/10 dark:text-zinc-200">
                      {priorityLabels[release.priority] || 'Média'}
                    </span>

                    <div className="grid gap-2 text-zinc-700 sm:grid-cols-4 dark:text-zinc-200">
                      <span className="sf-chip inline-flex min-w-0 items-center gap-1.5 rounded-2xl bg-white/70 px-2.5 py-2 shadow-sm backdrop-blur dark:bg-white/10">
                        <Music2 size={14} strokeWidth={1.75} />
                        <span className="truncate">{release.type}</span>
                      </span>
                      <span className="sf-chip inline-flex min-w-0 items-center gap-1.5 rounded-2xl bg-white/70 px-2.5 py-2 shadow-sm backdrop-blur dark:bg-white/10">
                        <Calendar size={14} strokeWidth={1.75} />
                        <span className="truncate">{formatDate(release.release_date)}</span>
                      </span>
                      <span className="sf-chip min-w-0 truncate rounded-2xl bg-white/70 px-2.5 py-2 shadow-sm backdrop-blur dark:bg-white/10">{release.status}</span>
                      <span className="sf-chip min-w-0 truncate rounded-2xl bg-white/70 px-2.5 py-2 shadow-sm backdrop-blur dark:bg-white/10">{release.genre || '-'}</span>
                    </div>

                    <div className="flex gap-2 lg:justify-end">
                      <button className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/100 text-zinc-700 shadow-sm backdrop-blur transition hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15" onClick={() => startEdit(release)} aria-label="Editar release" type="button">
                        <Pencil size={15} strokeWidth={1.9} />
                      </button>
                      <button className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/100 text-red-600 shadow-sm backdrop-blur transition hover:bg-red-50 dark:bg-white/10 dark:text-red-300 dark:hover:bg-white/15" onClick={() => deleteItem(release.id)} aria-label="Apagar release" type="button">
                        <Trash2 size={15} strokeWidth={1.9} />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {!visibleReleases.length && (
            <div className="rounded-3xl bg-zinc-100/70 p-8 text-center text-sm font-semibold text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
              Não existem releases para mostrar.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default ReleasesTable;






