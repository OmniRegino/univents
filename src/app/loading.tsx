export default function Loading() {
  return (
    <div className="flex items-center justify-center mt-5">
      <div className="text-center">
        <div className="w-16 h-16 border-8 border-dashed rounded-full animate-spin border-gray-600 mx-auto"></div>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">Loading...</p>
      </div>
    </div>
  );
}
