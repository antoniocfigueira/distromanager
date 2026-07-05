function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-3xl bg-white/100 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.06)] backdrop-blur-xl dark:bg-[#1c1c1e]/90 dark:shadow-none">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{label}</p>
          <strong className="mt-2 block text-2xl font-bold text-zinc-950 dark:text-zinc-100">{value}</strong>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-100/100 shadow-sm dark:bg-white/10">
          <Icon className={color} size={21} strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}

export default StatCard;
