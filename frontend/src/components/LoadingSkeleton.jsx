export default function LoadingSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 animate-pulse">
          <div className="flex gap-2 mb-3">
            <div className="h-6 w-16 bg-slate-200 dark:bg-slate-700 rounded-full" />
            <div className="h-6 w-20 bg-slate-200 dark:bg-slate-700 rounded-full" />
          </div>
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded mb-2 w-3/4" />
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded mb-1" />
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mb-4" />
          <div className="flex gap-4">
            <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-3 w-12 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
