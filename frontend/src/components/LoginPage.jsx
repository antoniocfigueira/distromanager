import { Eye, EyeOff } from 'lucide-react';
import appIcon from '../../icons/icon.png';
import { useState } from 'react';

function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isRegister = mode === 'register';

  async function submitForm(event) {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const body = isRegister ? { name, email, password } : { email, password };
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Não foi possível autenticar.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user, data.token);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f5f7] text-zinc-950">
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <section className="w-full max-w-sm rounded-[2rem] bg-white/90 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.10)] backdrop-blur-xl sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-zinc-100 p-2 shadow-sm">
              <img src={appIcon} alt="DistroManager" className="h-full w-full scale-[2.25] rounded-xl object-contain" />
            </div>
            <p className="text-sm font-bold text-zinc-500">DistroManager</p>
            <h1 className="mt-2 text-3xl font-bold tracking-normal text-zinc-950">
              {isRegister ? 'Criar conta' : 'Entrar'}
            </h1>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-full bg-zinc-100 p-1 text-sm font-bold">
            <button
              className={`rounded-full py-2 transition ${!isRegister ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500 shadow-none'}`}
              onClick={() => setMode('login')}
              type="button"
            >
              Login
            </button>
            <button
              className={`rounded-full py-2 transition ${isRegister ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500 shadow-none'}`}
              onClick={() => setMode('register')}
              type="button"
            >
              Criar conta
            </button>
          </div>

          <form className="space-y-3" onSubmit={submitForm}>
            {isRegister && (
              <input
                className="w-full rounded-2xl bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,122,255,0.18)]"
                placeholder="Nome"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
              />
            )}

            <input
              type="email"
              className="w-full rounded-2xl bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,122,255,0.18)]"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />

            <div className="flex items-center rounded-2xl bg-zinc-100 pr-2 transition focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(0,122,255,0.18)]">
              <input
                type={showPassword ? 'text' : 'password'}
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm font-semibold text-zinc-950 outline-none placeholder:text-zinc-400"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
              <button
                className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900"
                onClick={() => setShowPassword((current) => !current)}
                type="button"
                aria-label={showPassword ? 'Esconder password' : 'Mostrar password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {error && (
              <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                {error}
              </p>
            )}

            <button
              className="no-button-lift mt-2 flex w-full items-center justify-center rounded-full bg-[#007aff] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0a84ff] disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isLoading}
            >
              {isLoading ? 'A processar...' : isRegister ? 'Criar conta' : 'Entrar'}
            </button>
          </form>


        </section>
      </div>
    </main>
  );
}

export default LoginPage;



