import { CalendarPlus, CheckCircle2, Database, Shuffle, Trash2 } from 'lucide-react';
import { useState } from 'react';

const titles = [
  'Midnight Signal',
  'Neon Heart',
  'Golden Room',
  'After Hours',
  'Blue Static',
  'Last Call',
  'Velvet Sky',
  'City Lights',
  'No Sleep',
  'Ocean Drive',
  'Lost Tape',
  'Slow Motion',
  'New Wave',
  'Crystal Echo',
  'Radio Ghost',
  'Summer Rain',
  'Dark Bloom',
  'Future Love',
  'Silver Line',
  'Night Vision'
];

const artists = ['Drake', 'Taylor Swift', 'Quim Barreiros', 'Michael Jackson', 'Abel Pinto'];
const genres = ['pop', 'edm', 'hip hop', 'indie', 'r&b'];
const types = ['single', 'ep', 'album'];
const priorities = ['low', 'medium', 'high'];
const statuses = ['draft', 'pending', 'published'];

function getRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getReleaseDate(index) {
  const date = new Date();
  date.setDate(date.getDate() + index + Math.floor(Math.random() * 40));
  return date.toISOString().slice(0, 10);
}

function addDays(dateValue, days) {
  const date = new Date(`${dateValue.slice(0, 10)}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function createTestReleases() {
  return titles.map((title, index) => ({
    title,
    artist: getRandomItem(artists),
    type: getRandomItem(types),
    release_date: getReleaseDate(index),
    genre: getRandomItem(genres),
    distributor: 'DistroKid',
    priority: getRandomItem(priorities),
    status: getRandomItem(statuses),
    notes: 'Release criado para teste'
  }));
}

function AdminSettings({ user, releases, onCreated, onDeleteAll, onUserUpdate, getAuthHeaders }) {
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingMine, setIsDeletingMine] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState('');
  const [username, setUsername] = useState(user?.name || '');
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const isAdmin = user?.role === 'admin';

  async function updateUsername(event) {
    event.preventDefault();
    setMessage('');

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ name: username })
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Não foi possível alterar o username.');
      }

      onUserUpdate(result.user, result.token);
      setMessage(result.message || 'Username alterado com sucesso.');
    } catch (error) {
      setMessage(error.message);
    }
  }

  function updatePasswordForm(field, value) {
    setPasswordForm((current) => ({ ...current, [field]: value }));
  }

  async function changePassword(event) {
    event.preventDefault();
    setMessage('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage('A nova password e a confirmação não são iguais.');
      return;
    }

    setIsChangingPassword(true);

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Não foi possível alterar a password.');
      }

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setMessage(result.message || 'Password alterada com sucesso.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsChangingPassword(false);
    }
  }

  async function updateRelease(id, data) {
    await fetch(`/api/releases/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
  }

  async function runBulkUpdate(callback, successMessage) {
    setIsUpdating(true);
    setMessage('');

    try {
      for (const release of releases) {
        await updateRelease(release.id, callback(release));
      }

      await onCreated();
      setMessage(successMessage);
    } catch {
      setMessage('Não foi possível atualizar os releases.');
    } finally {
      setIsUpdating(false);
    }
  }

  async function seedReleases() {
    setIsCreating(true);
    setMessage('');

    try {
      const releases = createTestReleases();

      for (const release of releases) {
        await fetch('/api/releases', {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(release)
        });
      }

      await onCreated();
      setMessage('Foram criados 20 releases de teste.');
    } catch {
      setMessage('Não foi possível criar os releases de teste.');
    } finally {
      setIsCreating(false);
    }
  }

  async function deleteAllReleases() {
    const confirmed = window.confirm('Apagar todos os releases?');
    if (!confirmed) return;

    setIsDeleting(true);
    setMessage('');

    try {
      for (const release of releases) {
        await fetch(`/api/releases/${release.id}`, {
          method: 'DELETE',
          headers: getAuthHeaders()
        });
      }

      await onDeleteAll();
      setMessage('Todos os releases foram apagados.');
    } catch {
      setMessage('Não foi possível apagar todos os releases.');
    } finally {
      setIsDeleting(false);
    }
  }

  async function deleteMyReleases() {
    const confirmed = window.confirm('Apagar todos os releases da tua conta?');
    if (!confirmed) return;

    setIsDeletingMine(true);
    setMessage('');

    try {
      const response = await fetch('/api/releases', {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Não foi possível apagar os teus releases.');
      }

      await onDeleteAll();
      setMessage(result.message || 'Os teus releases foram apagados.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsDeletingMine(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-white/100 p-5 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
        <h2 className="font-bold text-zinc-950 dark:text-zinc-100">Definições</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Conta e preferências
        </p>
      </div>

      <form className="rounded-3xl bg-white/100 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.05)] dark:bg-[#1c1c1e]/90 dark:shadow-none" onSubmit={updateUsername}>
        <div className="mb-4">
          <h3 className="font-medium text-slate-900 dark:text-slate-100">Alterar username</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Atualizar o nome mostrado na conta
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            className="flex-1 rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Username"
            required
          />
          <button className="inline-flex items-center justify-center rounded-full bg-zinc-100 px-4 py-2 text-sm font-bold text-zinc-700 shadow-sm hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15">
            Guardar username
          </button>
        </div>
      </form>

      <form className="rounded-3xl bg-white/100 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.05)] dark:bg-[#1c1c1e]/90 dark:shadow-none" onSubmit={changePassword}>
        <div className="mb-4">
          <h3 className="font-medium text-slate-900 dark:text-slate-100">Alterar password</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Atualizar a password da tua conta
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <input
            className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10"
            type="password"
            placeholder="Password atual"
            value={passwordForm.currentPassword}
            onChange={(event) => updatePasswordForm('currentPassword', event.target.value)}
            autoComplete="current-password"
            required
          />
          <input
            className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10"
            type="password"
            placeholder="Nova password"
            value={passwordForm.newPassword}
            onChange={(event) => updatePasswordForm('newPassword', event.target.value)}
            autoComplete="new-password"
            required
          />
          <input
            className="rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold outline-none dark:bg-white/10"
            type="password"
            placeholder="Confirmar password"
            value={passwordForm.confirmPassword}
            onChange={(event) => updatePasswordForm('confirmPassword', event.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <button
          className="mt-4 inline-flex items-center justify-center rounded-full bg-zinc-100 px-4 py-2 text-sm font-bold text-zinc-700 shadow-sm hover:bg-zinc-200 disabled:opacity-60 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
          disabled={isChangingPassword}
        >
          {isChangingPassword ? 'A alterar...' : 'Alterar password'}
        </button>
      </form>

      <div className="rounded-3xl bg-red-50 p-4 shadow-[0_14px_40px_rgba(127,29,29,0.08)] dark:bg-red-500/10 dark:shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-medium text-red-900 dark:text-red-100">Apagar os meus releases</h3>
            <p className="mt-1 text-sm text-red-700 dark:text-red-200">
              Remove todos os releases ligados à tua conta
            </p>
          </div>

          <button
            className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
            onClick={deleteMyReleases}
            disabled={isDeletingMine}
          >
            <Trash2 size={16} />
            {isDeletingMine ? 'A apagar...' : 'Apagar meus releases'}
          </button>
        </div>
      </div>

      {isAdmin && (
        <div className="rounded-3xl bg-yellow-100/80 px-4 py-3 text-sm font-bold uppercase tracking-normal text-yellow-900 shadow-[0_14px_40px_rgba(0,0,0,0.05)] dark:bg-yellow-400/15 dark:text-yellow-100 dark:shadow-none">
          Definições admin só pra testar
        </div>
      )}

      {isAdmin && (
        <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl bg-white/100 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.05)] dark:bg-[#1c1c1e]/90 dark:shadow-none">
          <div className="mb-4">
            <h3 className="font-medium text-slate-900 dark:text-slate-100">Dados de teste</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              +20
            </p>
          </div>

          <button
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={seedReleases}
            disabled={isCreating}
          >
            <Database size={16} />
            {isCreating ? 'A criar...' : 'Criar 20 releases'}
          </button>
        </div>

        <div className="rounded-3xl bg-white/100 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.05)] dark:bg-[#1c1c1e]/90 dark:shadow-none">
          <div className="mb-4">
            <h3 className="font-medium text-slate-900 dark:text-slate-100">card status</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              estado dos releases (mudar todos)
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {['draft', 'pending', 'published'].map((status) => (
              <button
                key={status}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-200 disabled:opacity-60 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
                onClick={() => runBulkUpdate(() => ({ status }), `Todos os releases ficaram como ${status}.`)}
                disabled={isUpdating || releases.length === 0}
              >
                <CheckCircle2 size={15} />
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white/100 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.05)] dark:bg-[#1c1c1e]/90 dark:shadow-none">
          <div className="mb-4">
            <h3 className="font-medium text-slate-900 dark:text-slate-100">Prioridades</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              teste cor dos cards
            </p>
          </div>

          <button
            className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-200 disabled:opacity-60 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
            onClick={() => runBulkUpdate(() => ({ priority: getRandomItem(priorities) }), 'done')}
            disabled={isUpdating || releases.length === 0}
          >
            <Shuffle size={15} />
            prioridades random
          </button>
        </div>

        <div className="rounded-3xl bg-white/100 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.05)] dark:bg-[#1c1c1e]/90 dark:shadow-none">
          <div className="mb-4">
            <h3 className="font-medium text-slate-900 dark:text-slate-100">datas</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              adiar tudo 7 dias
            </p>
          </div>

          <button
            className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-200 disabled:opacity-60 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
            onClick={() => runBulkUpdate((release) => ({ release_date: addDays(release.release_date, 7) }), 'done')}
            disabled={isUpdating || releases.length === 0}
          >
            <CalendarPlus size={15} />
            Adiar 7 dias
          </button>
        </div>
        </div>
      )}

      {isAdmin && (
        <div className="rounded-3xl bg-red-50 p-4 shadow-[0_14px_40px_rgba(127,29,29,0.08)] dark:bg-red-500/10 dark:shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-medium text-red-900 dark:text-red-100">Limpar releases</h3>
            <p className="mt-1 text-sm text-red-700 dark:text-red-200">
              Apagar todos os releases da db
            </p>
          </div>

          <button
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={deleteAllReleases}
            disabled={isDeleting || releases.length === 0}
          >
            <Trash2 size={16} />
            {isDeleting ? 'A apagar...' : 'Apagar todos'}
          </button>
        </div>
        </div>
      )}

      {message && (
        <p className="rounded-2xl bg-white/100 px-3 py-2 text-sm font-semibold text-zinc-600 shadow-sm dark:bg-white/10 dark:text-zinc-300">
          {message}
        </p>
      )}
    </section>
  );
}

export default AdminSettings;


