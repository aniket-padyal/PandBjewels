// Shown while an admin page loads its data
export default function AdminLoading() {
  return (
    <div aria-hidden="true" className="animate-pulse space-y-4">
      <div className="h-8 w-48 rounded bg-gray-200 dark:bg-white/10" />
      <div className="h-16 rounded bg-gray-200 dark:bg-white/10" />
      <div className="h-16 rounded bg-gray-200 dark:bg-white/10" />
      <div className="h-16 rounded bg-gray-200 dark:bg-white/10" />
    </div>
  );
}
