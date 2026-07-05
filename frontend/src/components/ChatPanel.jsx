import { Bot, Send, Sparkles, X } from 'lucide-react';

function ChatPanel({ messages, chatInput, setChatInput, isTyping, onSubmit, onClose }) {
  const hasEmptyBotMessage = messages.some((message) => message.from === 'bot' && !message.text);

  function updateInput(event) {
    event.target.style.height = 'auto';
    event.target.style.height = `${Math.min(event.target.scrollHeight, 140)}px`;
    setChatInput(event.target.value);
  }

  function submitWithEnter(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form.requestSubmit();
    }
  }

  return (
    <aside className="flex h-full max-h-[calc(100vh-24px)] min-h-[520px] flex-col rounded-3xl bg-white/95 shadow-[0_24px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:h-[620px] dark:bg-[#1c1c1e]/95">
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-zinc-100 p-2 text-[#007aff] dark:bg-white/10 dark:text-[#0a84ff]">
              <Bot size={22} />
            </div>
            <div>
              <h2 className="font-bold text-zinc-950 dark:text-zinc-100">ReleaseBOT Chat</h2>
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Assistente AI</p>
            </div>
          </div>

          <button
            className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/10"
            onClick={onClose}
            aria-label="Fechar chat"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message, index) => message.text && (
          <div
            key={`${message.from}-${index}`}
            className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-2 text-sm leading-6 ${
                message.from === 'user'
                  ? 'rounded-br-sm bg-[#007aff] text-white'
                  : 'rounded-bl-sm bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-200'
              }`}
            >
              {message.text}
            </div>
          </div>
        ))}

        {isTyping && !hasEmptyBotMessage && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-zinc-100 px-4 py-3 text-zinc-500 dark:bg-white/10 dark:text-zinc-300">
              <Sparkles size={16} />
              <span className="text-sm">a escrever...</span>
            </div>
          </div>
        )}
      </div>

      <form className="p-4" onSubmit={onSubmit}>
        <div className="flex gap-2">
          <textarea
            rows={1}
            className="max-h-[140px] min-h-[40px] flex-1 resize-none rounded-2xl bg-zinc-100 px-3 py-2 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,122,255,0.18)] dark:bg-white/10 dark:text-zinc-100 dark:focus:bg-white/15"
            placeholder="Ex: faz um plano de promoção"
            value={chatInput}
            onChange={updateInput}
            onKeyDown={submitWithEnter}
          />
          <button className="rounded-full bg-[#007aff] px-3 text-white hover:bg-[#0a84ff]">
            <Send size={18} />
          </button>
        </div>
      </form>
    </aside>
  );
}

export default ChatPanel;



