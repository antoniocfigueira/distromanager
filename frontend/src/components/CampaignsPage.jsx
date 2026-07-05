import { Calendar, Check, Clipboard, Megaphone, Music2, Trash2 } from 'lucide-react';
import { useState } from 'react';

function getPlanSections(plan) {
  return (plan || '')
    .split('\n\n')
    .map((section) => section.trim())
    .filter(Boolean);
}

function formatDate(value) {
  if (!value) return 'Sem data';
  return value.slice(0, 10).split('-').reverse().join('/');
}

function renderInlineMarkdown(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`${part}-${index}`} className="font-bold text-inherit">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

function cleanPlanLine(line) {
  return line
    .replace(/^\s*\*\s+/, '')
    .replace(/^\s*-\s+/, '')
    .trim();
}

function isPlanHeading(section) {
  const lines = section.split('\n').map((line) => cleanPlanLine(line)).filter(Boolean);
  if (lines.length !== 1) return false;

  const text = lines[0].replace(/\*\*/g, '').trim();
  return text.endsWith(':');
}

function renderPlanSection(section) {
  return section.split('\n').map((line, index) => {
    const cleanLine = cleanPlanLine(line);
    if (!cleanLine) return null;

    return (
      <p key={`${cleanLine}-${index}`} className="mb-1 last:mb-0">
        {renderInlineMarkdown(cleanLine)}
      </p>
    );
  });
}

function getCampaignState(campaign, checkedSteps) {
  const sections = getPlanSections(campaign.plan);
  const steps = sections.filter((section) => !isPlanHeading(section));
  const done = sections.filter((section, index) =>
    !isPlanHeading(section) && checkedSteps[`${campaign.id}-${index}`]
  ).length;

  if (!steps.length || done === 0) {
    return {
      label: 'por começar',
      done,
      total: steps.length,
      style: 'bg-white/70 text-zinc-700 dark:bg-white/10 dark:text-zinc-200',
      card: 'from-zinc-300/85 to-zinc-100 dark:from-zinc-700/45 dark:to-zinc-500/20'
    };
  }

  if (done === steps.length) {
    return {
      label: 'concluída',
      done,
      total: steps.length,
      style: 'bg-emerald-500/20 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-100',
      card: 'from-emerald-600/85 to-teal-300 dark:from-emerald-700/45 dark:to-teal-500/20'
    };
  }

  return {
    label: 'em progresso',
    done,
    total: steps.length,
    style: 'bg-amber-400/25 text-amber-950 dark:bg-amber-400/15 dark:text-amber-100',
    card: 'from-orange-500/85 to-yellow-300 dark:from-orange-700/45 dark:to-yellow-500/20'
  };
}

function CampaignsPage({ campaigns, onDelete }) {
  const [selectedId, setSelectedId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState(() => {
    const saved = localStorage.getItem('campaignSteps');
    return saved ? JSON.parse(saved) : {};
  });

  const selectedCampaign =
    campaigns.find((campaign) => campaign.id === selectedId) ||
    campaigns[0] ||
    null;
  const selectedState = selectedCampaign ? getCampaignState(selectedCampaign, checkedSteps) : null;

  async function copyPlan() {
    if (!selectedCampaign?.plan) return;
    await navigator.clipboard.writeText(selectedCampaign.plan);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }


  async function deleteCampaign(event, campaignId) {
    event.stopPropagation();
    const confirmed = window.confirm('Apagar esta campanha?');
    if (!confirmed || !onDelete) return;
    await onDelete(campaignId);
  }
  function toggleStep(campaignId, index) {
    const key = `${campaignId}-${index}`;
    const updatedSteps = {
      ...checkedSteps,
      [key]: !checkedSteps[key]
    };

    setCheckedSteps(updatedSteps);
    localStorage.setItem('campaignSteps', JSON.stringify(updatedSteps));
  }

  return (
    <section className="flex flex-col gap-4 lg:h-[calc(100vh-310px)] lg:min-h-[460px] lg:overflow-hidden">
      <div className="shrink-0 rounded-3xl bg-white/100 p-5 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Campanhas</p>
            <h2 className="mt-1 text-xl font-bold text-zinc-950 dark:text-zinc-100">
              Planos de promoção
            </h2>
          </div>
          <span className="inline-flex w-fit rounded-full bg-zinc-100 px-3 py-2 text-sm font-bold text-zinc-700 dark:bg-white/10 dark:text-zinc-200">
            {campaigns.length} campanhas
          </span>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[340px_1fr]">
        <div className="flex min-h-0 flex-col rounded-3xl bg-white/100 p-4 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold text-zinc-950 dark:text-zinc-100">Campanhas criadas</h3>
          </div>

          <div className="max-h-72 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1 lg:max-h-none">
            {campaigns.map((campaign) => (
              <article
                key={campaign.id}
                className={`group relative overflow-hidden rounded-3xl bg-gradient-to-b p-4 text-left shadow-sm transition dark:shadow-none ${getCampaignState(campaign, checkedSteps).card} ${
                  selectedCampaign?.id === campaign.id ? 'ring-2 ring-white/70 dark:ring-white/15' : ''
                }`}
                onClick={() => setSelectedId(campaign.id)}
              >
                <div className="pointer-events-none absolute inset-0 rounded-3xl bg-white/0 opacity-0 transition duration-200 group-hover:bg-white/25 group-hover:opacity-100 dark:group-hover:bg-white/10" />
                <div className="relative z-10 flex items-start gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="rounded-2xl bg-white/65 p-2 text-zinc-700 shadow-sm backdrop-blur dark:bg-white/10 dark:text-zinc-200">
                      <Megaphone size={17} strokeWidth={1.9} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-bold text-white">{campaign.title}</p>
                      </div>

                      <div className="mt-3 grid gap-2 text-zinc-700 dark:text-zinc-200">
                        <span className="sf-chip inline-flex items-center gap-1.5 rounded-2xl bg-white/70 px-2.5 py-2 shadow-sm dark:bg-white/10">
                          <Music2 size={14} strokeWidth={1.75} />
                          {campaign.release_title || 'Release'}
                        </span>
                        <span className="sf-chip inline-flex items-center gap-1.5 rounded-2xl bg-white/70 px-2.5 py-2 shadow-sm dark:bg-white/10">
                          <Calendar size={14} strokeWidth={1.75} />
                          {formatDate(campaign.created_at)}
                        </span>
                      </div>

                      <p className="mt-2 truncate text-xs font-semibold text-zinc-700/75 dark:text-zinc-300">
                        {campaign.artist || 'Sem artista'}
                      </p>
                    </div>
                  </div>

                  <button
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-zinc-700 shadow-sm backdrop-blur transition hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
                    onClick={(event) => deleteCampaign(event, campaign.id)}
                    aria-label="Apagar campanha"
                    type="button"
                  >
                    <Trash2 size={15} strokeWidth={1.9} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <article className="flex min-h-0 flex-col rounded-3xl bg-white/100 p-5 shadow-[0_18px_55px_rgba(0,0,0,0.07)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
          {selectedCampaign ? (
            <>
              <div className="mb-5 flex shrink-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-xl font-bold text-zinc-950 dark:text-zinc-100">
                    {selectedCampaign.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2 text-zinc-700 dark:text-zinc-200">
                    <span className="sf-chip inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-2 dark:bg-white/10">
                      <Music2 size={14} strokeWidth={1.75} />
                      {selectedCampaign.release_title}
                    </span>
                    <span className="sf-chip inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-2 dark:bg-white/10">
                      <Calendar size={14} strokeWidth={1.75} />
                      {formatDate(selectedCampaign.created_at)}
                    </span>
                    <span className={`sf-chip rounded-full px-3 py-2 ${selectedState.style}`}>
                      {selectedState.label}
                    </span>
                    <span className="sf-chip rounded-full bg-zinc-100 px-3 py-2 dark:bg-white/10">
                      {selectedState.done}/{selectedState.total} passos
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                    {selectedCampaign.artist}
                  </p>
                </div>

                <button
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-950 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  onClick={copyPlan}
                >
                  {copied ? <Check size={16} /> : <Clipboard size={16} />}
                  {copied ? 'Copiado' : 'Copiar plano'}
                </button>
              </div>

              <div className="max-h-[430px] min-h-0 flex-1 space-y-3 overflow-y-auto pr-2 lg:max-h-none">
                {getPlanSections(selectedCampaign.plan).map((section, index) => {
                  if (isPlanHeading(section)) {
                    return (
                      <div
                        key={`${selectedCampaign.id}-${index}`}
                        className="rounded-3xl px-4 py-2 text-sm font-bold text-zinc-950 dark:text-zinc-100"
                      >
                        {renderPlanSection(section)}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`${selectedCampaign.id}-${index}`}
                      className={`flex items-start gap-3 rounded-3xl p-4 transition ${
                        checkedSteps[`${selectedCampaign.id}-${index}`]
                          ? 'bg-zinc-200/80 opacity-75 dark:bg-white/5'
                          : 'bg-zinc-100/70 dark:bg-white/10'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="mt-1 h-4 w-4 shrink-0 rounded text-zinc-900 focus:ring-zinc-400 dark:text-white dark:focus:ring-white/30"
                        checked={Boolean(checkedSteps[`${selectedCampaign.id}-${index}`])}
                        onChange={() => toggleStep(selectedCampaign.id, index)}
                      />
                      <div className={`text-sm leading-6 transition ${
                        checkedSteps[`${selectedCampaign.id}-${index}`]
                          ? 'text-zinc-500 dark:text-zinc-500'
                          : 'text-zinc-700 dark:text-zinc-200'
                      }`}
                      >
                        {renderPlanSection(section)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="rounded-3xl bg-zinc-100/70 p-8 text-center text-sm font-semibold text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
              Ainda não existem campanhas.
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

export default CampaignsPage;












