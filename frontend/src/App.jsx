import { BarChart3, Bot, CalendarClock, CircleCheckBig, CircleDashed, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import AdminSettings from './components/AdminSettings.jsx';
import AnalyticsPanel from './components/AnalyticsPanel.jsx';
import CalendarPreview from './components/CalendarPreview.jsx';
import CampaignsPage from './components/CampaignsPage.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import LoginPage from './components/LoginPage.jsx';
import ReleasesList from './components/ReleasesList.jsx';
import ReleasesTable from './components/ReleasesTable.jsx';
import Sidebar from './components/Sidebar.jsx';
import StatCard from './components/StatCard.jsx';
import appIcon from '../icons/icon.png';

function getStoredUser() {
  const storedUser = localStorage.getItem('user');
  return storedUser ? JSON.parse(storedUser) : null;
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(getStoredUser);
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(token && user));
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [isChatClosing, setIsChatClosing] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [activePage, setActivePage] = useState('Dashboard');
  const [releases, setReleases] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Olá, sou o ReleaseBOT. Posso ajudar a organizar lançamentos, campanhas e calendário.'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;

    loadCurrentUser();
    loadReleases();
    loadCampaigns();
  }, [isLoggedIn]);

  function getAuthHeaders(extraHeaders = {}) {
    return {
      ...extraHeaders,
      Authorization: `Bearer ${token}`
    };
  }

  function handleLogin(loggedUser, authToken) {
    setUser(loggedUser);
    setToken(authToken);
    setIsLoggedIn(true);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setToken('');
    setUser(null);
    setShowChat(false);
    setIsChatClosing(false);
    setActivePage('Dashboard');
    setChatInput('');
    setIsTyping(false);
  }

  function openChat() {
    setIsChatClosing(false);
    setShowChat(true);
  }

  function closeChat() {
    setIsChatClosing(true);
    setTimeout(() => {
      setShowChat(false);
      setIsChatClosing(false);
    }, 170);
  }

  function handleUserUpdate(updatedUser, authToken) {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);

    if (authToken) {
      localStorage.setItem('token', authToken);
      setToken(authToken);
    }
  }


  async function loadCurrentUser() {
    try {
      const response = await fetch('/api/auth/me', {
        headers: getAuthHeaders()
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      const result = await response.json();

      if (result.success) {
        localStorage.setItem('user', JSON.stringify(result.user));
        setUser(result.user);
      }
    } catch {
      return;
    }
  }
  async function loadReleases() {
    try {
      const response = await fetch('/api/releases', {
        headers: getAuthHeaders()
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      const result = await response.json();

      if (result.success) {
        setReleases(result.data);
      }
    } catch {
      setMessages((current) => [
        ...current,
        { from: 'bot', text: 'Não foi possível ligar ao backend.' }
      ]);
    }
  }

  async function loadCampaigns() {
    try {
      const response = await fetch('/api/campaigns', {
        headers: getAuthHeaders()
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      const result = await response.json();

      if (result.success) {
        setCampaigns(result.data);
      }
    } catch {
      setCampaigns([]);
    }
  }

  async function sendMessage(event) {
    event.preventDefault();
    if (!chatInput.trim()) return;

    const message = chatInput;
    const botMessageIndex = messages.length + 1;

    setMessages((current) => [
      ...current,
      { from: 'user', text: message },
      { from: 'bot', text: '' }
    ]);
    setChatInput('');
    setIsTyping(true);

    try {
      const source = new EventSource(`/api/ai/stream?message=${encodeURIComponent(message)}&token=${encodeURIComponent(token)}`);

      source.addEventListener('chunk', (event) => {
        const data = JSON.parse(event.data);
        setMessages((current) =>
          current.map((item, index) =>
            index === botMessageIndex ? { ...item, text: item.text + data.text } : item
          )
        );
      });

      source.addEventListener('done', async (event) => {
        const result = JSON.parse(event.data);
        source.close();
        setIsTyping(false);
        setReleases(result.releases);

        setMessages((current) =>
          current.map((item, index) =>
            index === botMessageIndex ? { ...item, text: result.reply } : item
          )
        );

        if (result.ui?.activePage) {
          setActivePage(result.ui.activePage);
        }
        if (result.ui?.refreshCampaigns) {
          await loadCampaigns();
        }
      });

      source.addEventListener('error', (event) => {
        source.close();
        setIsTyping(false);
        const data = event.data ? JSON.parse(event.data) : { error: 'Erro no streaming.' };
        setMessages((current) =>
          current.map((item, index) =>
            index === botMessageIndex ? { ...item, text: data.error } : item
          )
        );
      });
    } catch {
      setMessages((current) => [
        ...current,
        { from: 'bot', text: 'Não foi possível comunicar com o bot.' }
      ]);
      setIsTyping(false);
    }
  }


  async function deleteCampaign(id) {
    const response = await fetch(`/api/campaigns/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    const result = await response.json();

    if (result.success) {
      await loadCampaigns();
    }
  }
  async function updateRelease(id, data) {
    const response = await fetch(`/api/releases/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    const result = await response.json();

    if (result.success) {
      await loadReleases();
    }
  }

  async function createRelease(data) {
    const response = await fetch('/api/releases', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    const result = await response.json();

    if (result.success) {
      await loadReleases();
    }
  }

  async function deleteRelease(id) {
    const response = await fetch(`/api/releases/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    const result = await response.json();

    if (result.success) {
      await loadReleases();
    }
  }

  const pending = releases.filter((release) => release.status === 'pending').length;
  const published = releases.filter((release) => release.status === 'published').length;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = releases.filter((release) => release.release_date?.slice(0, 10) >= today).length;
  const recentReleases = [...releases].sort((first, second) => second.id - first.id);

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <main className="min-h-screen bg-[#f5f5f7] p-4 text-zinc-950 md:p-6 dark:bg-[#050505] dark:text-zinc-100">
        <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-7xl flex-col gap-5">
          <div className="grid flex-1 gap-5 lg:grid-cols-[220px_1fr]">
            <div className="flex items-center justify-between rounded-2xl bg-white/75 p-3 shadow-[0_12px_35px_rgba(0,0,0,0.06)] backdrop-blur-xl lg:hidden dark:bg-[#1c1c1e]/90 dark:shadow-none">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl bg-zinc-100 p-1.5 dark:bg-white/10">
                  <img src={appIcon} alt="DistroManager" className="h-full w-full scale-[2.25] rounded-xl object-contain" />
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-950 dark:text-zinc-100">DistroManager</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{activePage}</p>
                </div>
              </div>
              <button
                className="rounded-full bg-zinc-100 p-2 text-zinc-700 shadow-sm dark:bg-white/10 dark:text-zinc-200"
                onClick={() => setShowMenu(true)}
                aria-label="Abrir menu"
              >
                <Menu size={20} />
              </button>
            </div>

            <div className="hidden lg:block">
              <Sidebar activePage={activePage} setActivePage={setActivePage} user={user} />
            </div>

            {showMenu && (
              <div className="fixed inset-0 z-50 bg-black/45 p-4 backdrop-blur-sm lg:hidden">
                <div className="mb-3 flex justify-end">
                  <button
                    className="rounded-full bg-white p-2 text-zinc-700 shadow-sm dark:bg-[#1c1c1e] dark:text-zinc-200"
                    onClick={() => setShowMenu(false)}
                    aria-label="Fechar menu"
                  >
                    <X size={20} />
                  </button>
                </div>
                <Sidebar
                  activePage={activePage}
                  user={user}
                  setActivePage={(page) => {
                    setActivePage(page);
                    setShowMenu(false);
                  }}
                />
              </div>
            )}

            <section className="space-y-5">
              <Header
                isDarkMode={isDarkMode}
                setIsDarkMode={setIsDarkMode}
                onLogout={handleLogout}
                user={user}
              />

              {activePage === 'Dashboard' && (
                <>
                  <div className="grid gap-4 md:grid-cols-4">
                    <StatCard icon={CircleDashed} label="Pendentes" value={pending} color="text-orange-500 dark:text-orange-300" />
                    <StatCard icon={CalendarClock} label="Próximos" value={upcoming} color="text-blue-500 dark:text-blue-300" />
                    <StatCard icon={CircleCheckBig} label="Publicados" value={published} color="text-emerald-500 dark:text-emerald-300" />
                    <button
                      className="flex items-center justify-between rounded-3xl bg-white/100 p-4 text-left shadow-[0_18px_55px_rgba(0,0,0,0.07)] transition hover:bg-zinc-100 dark:bg-[#1c1c1e]/90 dark:shadow-none dark:hover:bg-[#2c2c2e]"
                      onClick={() => setShowAnalytics((current) => !current)}
                      type="button"
                      aria-label="Mostrar analytics"
                    >
                      <div>
                        <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Analytics</p>
                        <p className="mt-3 text-2xl font-bold text-zinc-950 dark:text-zinc-100">{showAnalytics ? 'On' : 'Off'}</p>
                      </div>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-200">
                        <BarChart3 size={22} strokeWidth={1.9} />
                      </span>
                    </button>
                  </div>

                  {showAnalytics && <AnalyticsPanel releases={releases} />}

                  <ReleasesList releases={recentReleases.slice(0, 6)} onUpdate={updateRelease} onCreate={createRelease} onDelete={deleteRelease} />
                </>
              )}

              {activePage === 'Releases' && (
                <ReleasesTable releases={releases} onUpdate={updateRelease} onDelete={deleteRelease} user={user} />
              )}

              {activePage === 'Calendário' && <CalendarPreview releases={releases} onUpdate={updateRelease} />}

              {activePage === 'Campanhas' && <CampaignsPage campaigns={campaigns} onDelete={deleteCampaign} />}

              {activePage === 'Definições' && (
                <AdminSettings
                  user={user}
                  releases={releases}
                  onCreated={loadReleases}
                  onDeleteAll={loadReleases}
                  onUserUpdate={handleUserUpdate}
                  getAuthHeaders={getAuthHeaders}
                />
              )}
            </section>
          </div>

          <Footer />
        </div>

        {!showChat && (
          <button
            className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-[22px] bg-white/85 text-[#007aff] shadow-[0_18px_45px_rgba(0,0,0,0.16),inset_0_0_0_1px_rgba(255,255,255,0.55)] backdrop-blur-xl transition hover:bg-zinc-100 hover:shadow-[0_20px_55px_rgba(0,122,255,0.20),inset_0_0_0_1px_rgba(255,255,255,0.55)] active:scale-95 dark:bg-[#1c1c1e]/90 dark:text-[#0a84ff] dark:shadow-[0_18px_45px_rgba(0,0,0,0.35),inset_0_0_0_1px_rgba(255,255,255,0.08)] dark:hover:bg-[#2c2c2e]"
            onClick={openChat}
            aria-label="Abrir chat AI"
          >
            <Bot size={24} strokeWidth={1.9} />
          </button>
        )}

        {showChat && (
          <div className={`fixed inset-0 z-50 bg-black/20 p-3 backdrop-blur-sm sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[380px] sm:bg-transparent sm:p-0 sm:backdrop-blur-0 ${isChatClosing ? 'chat-pop-out' : 'chat-pop-in'}`}>
            <ChatPanel
              messages={messages}
              chatInput={chatInput}
              setChatInput={setChatInput}
              isTyping={isTyping}
              onSubmit={sendMessage}
              onClose={closeChat}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;













