export function PleterDivider() {
  return (
    <div className="max-w-6xl mx-auto px-6" aria-hidden="true">
      <div className="flex items-center gap-4 py-2">
        <div className="h-px flex-1 bg-[#E4DDD3] dark:bg-[#332D27]" />
        <svg
          width="64"
          height="14"
          viewBox="0 0 64 14"
          fill="none"
          className="text-[#9E1B24]/65 dark:text-[#E0525C]/75 shrink-0"
        >
          <path
            d="M2 7L8 2L14 7L8 12L2 7ZM16 7L24 2L32 7L24 12L16 7ZM32 7L40 2L48 7L40 12L32 7ZM50 7L56 2L62 7L56 12L50 7Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="8" cy="7" r="1.4" fill="#B48327" />
          <circle cx="24" cy="7" r="1.4" fill="currentColor" />
          <circle cx="40" cy="7" r="1.4" fill="currentColor" />
          <circle cx="56" cy="7" r="1.4" fill="#B48327" />
        </svg>
        <div className="h-px flex-1 bg-[#E4DDD3] dark:bg-[#332D27]" />
      </div>
    </div>
  );
}
