import { ThemeToggle } from '#/components/theme/ThemeToggle';

export default function Loading() {
  return (
    <div className="day:bg-[#f8f6f0] day:text-[#1d1a17] fixed inset-0 z-50 flex items-center justify-center bg-[#0d0c0b] text-[#f4eee4]">
      <div className="absolute top-5 right-5">
        <ThemeToggle inline />
      </div>
      <div role="status" className="flex flex-col items-center gap-4">
        <div
          aria-hidden="true"
          className="day:border-[#ded4c6] day:border-t-[#8a651f] h-16 w-16 rounded-full border-[6px] border-white/15 border-t-[#cfac6c] motion-safe:animate-spin"
        />
        <p className="text-xl font-medium">Loading designs…</p>
      </div>
    </div>
  );
}
