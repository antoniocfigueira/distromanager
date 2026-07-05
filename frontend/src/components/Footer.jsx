import { Github } from 'lucide-react';

function Footer() {
  return (
    <footer className="rounded-3xl bg-white/70 px-5 py-4 shadow-[0_14px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
      <div className="flex flex-col gap-3 text-sm font-semibold text-zinc-500 sm:flex-row sm:items-center sm:justify-between dark:text-zinc-400">
        <p>
          © 2026 DistroManager. Desenvolvido por António Figueira.
        </p>
        <a
          className="inline-flex items-center gap-2 font-semibold text-zinc-700 hover:text-[#007aff] dark:text-zinc-200 dark:hover:text-[#0a84ff]"
          href="https://github.com/antoniocfigueira"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <Github size={18} />
          GitHub
        </a>
      </div>
    </footer>
  );
}

export default Footer;
