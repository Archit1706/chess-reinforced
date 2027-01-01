/** Where the menu and the footer lead. `npm test` checks that every page is in one of them. */
export interface SiteLink {
  href: string;
  label: string;
}

/** Always visible on wide screens, so only as many as fit at 1024px. */
export const mainLinks: SiteLink[] = [
  { href: '/lessons', label: 'Learn' },
  { href: '/puzzles', label: 'Puzzles' },
  { href: '/openings', label: 'Openings' },
  { href: '/play', label: 'Play' },
  { href: '/analysis', label: 'Analysis' },
  { href: '/games', label: 'Games' },
  { href: '/dashboard', label: 'Progress' },
];

/** Under "More" on wide screens. */
export const moreLinks: SiteLink[] = [
  { href: '/endgames', label: 'Endgames' },
  { href: '/two-player', label: 'Two players' },
  { href: '/guides', label: 'Guides' },
  { href: '/study', label: 'Famous games' },
  { href: '/openings/practice', label: 'Opening practice' },
  { href: '/openings/timed', label: 'Timed opening drill' },
  { href: '/openings/mine', label: 'My own openings' },
  { href: '/games/check', label: 'Openings check' },
  { href: '/coordinates', label: 'Coordinates' },
];

export const footerColumns: { title: string; links: SiteLink[] }[] = [
  {
    title: 'Learn',
    links: [
      { href: '/lessons', label: 'All lessons' },
      { href: '/guides', label: 'Chess guides' },
      { href: '/guides/how-to-play-chess', label: 'How to play chess' },
      { href: '/guides/best-chess-openings-for-beginners', label: 'Openings for beginners' },
      { href: '/guides/chess-terms', label: 'Chess terms' },
      { href: '/study', label: 'Famous games' },
    ],
  },
  {
    title: 'Practice',
    links: [
      { href: '/puzzles', label: 'Daily puzzle' },
      { href: '/puzzles/mate-in-1', label: 'Mate in 1 puzzles' },
      { href: '/puzzles/mate-in-2', label: 'Mate in 2 puzzles' },
      { href: '/puzzles/fork', label: 'Fork puzzles' },
      { href: '/openings', label: 'Opening trainer' },
      { href: '/openings/practice', label: 'Opening practice' },
      { href: '/openings/timed', label: 'Timed opening drill' },
      { href: '/openings/mine', label: 'Add your own openings' },
      { href: '/endgames', label: 'Endgame trainer' },
      { href: '/coordinates', label: 'Coordinates trainer' },
    ],
  },
  {
    title: 'Play and review',
    links: [
      { href: '/play', label: 'Play the computer' },
      { href: '/two-player', label: 'Two players, one device' },
      { href: '/analysis', label: 'Analysis board' },
      { href: '/games', label: 'My games' },
      { href: '/games/check', label: 'Openings check' },
      { href: '/dashboard', label: 'Your progress' },
      { href: '/settings', label: 'Settings' },
    ],
  },
];

/** The menu entry a page belongs to: the most specific one that contains it. */
export function currentLink(pathname: string | null): string | undefined {
  return [...mainLinks, ...moreLinks]
    .map((l) => l.href)
    .filter((href) => pathname === href || pathname?.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}
