export function TreeMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 42 44" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 39V12m0 18L10 20m11 6 11-12M21 17l-5-6" />
        <path d="M20 17C13 14 11 7 14 3c6 1 10 7 6 14ZM17 26C9 27 4 21 4 16c8 0 12 4 13 10Zm6-6c-1-8 3-14 10-15 2 7-3 13-10 15Zm1 11c3-7 9-10 15-8-2 7-8 11-15 8ZM9 39c8-4 17-4 25 0" />
      </g>
    </svg>
  );
}
export default function Brand() {
  return (
    <span className="brand">
      <TreeMark />
      <span>TouchTree</span>
    </span>
  );
}
