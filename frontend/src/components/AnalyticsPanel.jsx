function getMonthLabel(value) {
  if (!value) return 'Sem data';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return date.toLocaleDateString('pt-PT', { month: 'short' });
}

function countBy(items, getKey) {
  return items.reduce((totals, item) => {
    const key = getKey(item) || 'Sem dados';
    return {
      ...totals,
      [key]: (totals[key] || 0) + 1
    };
  }, {});
}

function getChartData(items, getKey, limit = 5) {
  return Object.entries(countBy(items, getKey))
    .map(([label, value]) => ({ label, value }))
    .sort((first, second) => second.value - first.value)
    .slice(0, limit);
}

function MiniChart({ title, data }) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="rounded-3xl bg-white/100 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.05)] dark:bg-[#1c1c1e]/90 dark:shadow-none">
      <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-100">{title}</h3>
      <div className="mt-4 space-y-3">
        {data.length ? data.map((item) => (
          <div key={item.label}>
            <div className="sf-chip mb-1 flex items-center justify-between text-zinc-500 dark:text-zinc-400">
              <span className="truncate">{item.label}</span>
              <span>{item.value}</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-100 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
                style={{ width: `${Math.max(12, (item.value / max) * 100)}%` }}
              />
            </div>
          </div>
        )) : (
          <p className="sf-chip text-zinc-500 dark:text-zinc-400">Sem dados.</p>
        )}
      </div>
    </div>
  );
}

function AnalyticsPanel({ releases }) {
  const monthData = getChartData(releases, (release) => getMonthLabel(release.release_date), 6);
  const genreData = getChartData(releases, (release) => release.genre || 'Sem género');
  const statusData = getChartData(releases, (release) => release.status || 'draft');

  return (
    <section className="grid gap-4 lg:grid-cols-3">
      <MiniChart title="Releases por mês" data={monthData} />
      <MiniChart title="Géneros principais" data={genreData} />
      <MiniChart title="Estados" data={statusData} />
    </section>
  );
}

export default AnalyticsPanel;
