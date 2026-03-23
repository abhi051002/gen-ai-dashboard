export default function LoadingSkeleton() {
  return (
    <div className="animate-fade-in-up rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center gap-3 mb-5">
        <div className="shimmer h-3 w-24 rounded-full" />
        <div className="shimmer h-3 w-12 rounded-full" />
      </div>
      <div className="shimmer rounded-xl" style={{ height: '300px' }} />
      <div className="mt-4 shimmer h-3 w-32 rounded-full" />
    </div>
  );
}
