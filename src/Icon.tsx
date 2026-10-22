const paths: Record<string, string> = {
  compass: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4 6-3 5-5 3 3-5 5-3Z",
  grid: "M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z",
  bag: "M4 7h16v14H4V7Zm4 0V3h8v4M8 7v14m8-14v14",
  heart:
    "M20 4a5.5 5.5 0 0 0-8 1 5.5 5.5 0 0 0-8-1 5.5 5.5 0 0 0 0 8l8 9 8-9a5.5 5.5 0 0 0 0-8Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  pin: "M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 0 1 14 0Zm-4 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  calendar: "M3 5h18v16H3V5Zm4-3v6m10-6v6M3 10h18",
  users:
    "M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-7 18v-3c0-6 14-6 14 0v3H2Zm15-16c5 0 5 7 1 7m2 3c2 0 3 3 3 6",
  plus: "M12 4v16M4 12h16",
  close: "m6 6 12 12M6 18 18 6",
  menu: "M4 6h16M4 12h16M4 18h16",
  search: "m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2",
  check: "m5 12 4 4L19 6",
  edit: "m15 4 5 5M4 20l5-1L21 7l-5-5L4 14v6Z",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
  up: "m5 15 7-7 7 7",
  down: "m5 9 7 7 7-7",
  wallet: "M3 6h17v15H3V6Zm0 0 14-3v3m-1 6h5v5h-5v-5",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  info: "M12 10v7m0-11v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  plane: "m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2",
  coffee: "M3 8h13v7c0 7-13 7-13 0V8Zm13 1h3c5 0 5 7-3 7M6 2v3m5-3v3M1 22h18",
  leaf: "M20 3C9 2 2 7 5 15c4 8 15 3 15-12ZM4 21l11-11",
  museum: "m2 8 10-6 10 6H2Zm2 3v8m5-8v8m6-8v8m5-8v8M2 22h20",
  walk: "m14 8 3 4h4M7 22l3-7m4 7-2-6 1-6-3 3H5m9-11a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
  map: "m3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3V5Zm6-3v17m6-14v17",
  star: "m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6",
  reset: "M4 4v6h6M4 10l5-5a7 7 0 1 1-1 12",
  note: "M5 3h14v18H5V3Zm4 5h6m-6 4h6m-6 4h4",
  copy: "M8 8h13v13H8V8ZM3 16V3h13",
  expand: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
};
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.compass} />
    </svg>
  );
}
export const categoryIcon = (category: string) =>
  ({
    Passeio: "walk",
    Gastronomia: "coffee",
    Cultura: "museum",
    Natureza: "leaf",
  })[category] || "wallet";
