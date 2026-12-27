export default function Loading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-[320px] rounded-[28px] border border-white/10 bg-white/[0.04]" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-32 rounded-2xl border border-white/10 bg-white/[0.04]" />
        ))}
      </div>
      <div className="h-64 rounded-3xl border border-white/10 bg-white/[0.04]" />
      <p className="text-center text-sm text-white/40">গান লোড হচ্ছে…</p>
    </div>
  );
}
