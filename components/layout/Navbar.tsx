'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  BookOpen,
  Castle,
  Puzzle,
  Swords,
  Trophy,
  BarChart3,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  FilePlus2,
  Flame,
  History,
  Wand2,
  Compass,
  ChevronDown,
  GraduationCap,
  Grid3x3,
  ListChecks,
  Repeat,
  Timer,
  Users,
  type LucideIcon,
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useUserStore } from '@/store/user-store';
import { AuthButtons } from '@/components/auth/AuthButtons';
import { OfflineBadge } from '@/components/offline/OfflineBadge';
import { LogoMark } from '@/components/layout/Logo';
import { currentLink, mainLinks, moreLinks } from '@/lib/site-links';
import { cn } from '@/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  '/lessons': BookOpen,
  '/puzzles': Puzzle,
  '/openings': GraduationCap,
  '/play': Swords,
  '/analysis': Wand2,
  '/games': History,
  '/dashboard': BarChart3,
  '/endgames': Castle,
  '/two-player': Users,
  '/guides': Compass,
  '/study': Trophy,
  '/openings/practice': Repeat,
  '/openings/timed': Timer,
  '/openings/mine': FilePlus2,
  '/games/check': ListChecks,
  '/coordinates': Grid3x3,
};

const barItem = cn(
  'relative flex items-center px-2.5 text-[0.95rem] font-medium transition-colors xl:px-3.5',
  'after:absolute after:inset-x-2.5 xl:after:inset-x-3.5 after:bottom-0 after:h-1 after:origin-left after:bg-signal after:transition-transform after:duration-200'
);
const barItemState = (active: boolean) =>
  active
    ? 'text-foreground after:scale-x-100'
    : 'text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-100';

export function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user } = useUserStore();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const current = currentLink(pathname);
  const inMore = moreLinks.some((l) => l.href === current);

  const streak = user?.stats.currentStreak || 0;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" aria-label="Chess Reinforced, home" className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8" />
            <span className="hidden font-display text-lg font-extrabold tracking-[-0.04em] sm:inline lg:hidden xl:inline">
              Chess Reinforced
            </span>
          </Link>

          {/* Desktop Navigation — only at lg+, where all the labelled links fit.
              Between md and lg the bar used to overflow horizontally, so the
              fully-labelled mobile menu covers everything below lg instead. */}
          <div className="hidden h-full lg:flex items-stretch">
            {mainLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={href === current ? 'page' : undefined}
                className={cn(barItem, barItemState(href === current))}
              >
                {label}
              </Link>
            ))}
            {/* Not modal, so the page can still scroll. */}
            <DropdownMenu.Root modal={false}>
              <DropdownMenu.Trigger className={cn(barItem, barItemState(inMore), 'group gap-1')}>
                More
                <ChevronDown aria-hidden className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  className="z-50 min-w-[14rem] border-2 border-foreground bg-background py-1 text-foreground"
                >
                  {moreLinks.map(({ href, label }) => {
                    const Icon = ICONS[href];
                    return (
                      <DropdownMenu.Item key={href} asChild>
                        <Link
                          href={href}
                          aria-current={href === current ? 'page' : undefined}
                          className={cn(
                            'flex items-center gap-3 px-4 py-2.5 text-[0.95rem] font-medium outline-none data-[highlighted]:bg-signal data-[highlighted]:text-ink',
                            href === current && 'bg-primary-600/10'
                          )}
                        >
                          <Icon aria-hidden className="h-4 w-4" />
                          {label}
                        </Link>
                      </DropdownMenu.Item>
                    );
                  })}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <OfflineBadge />

            {/* Streak indicator */}
            {streak > 0 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-orange-500/10 text-orange-500">
                    <Flame className="h-4 w-4 animate-flame" />
                    <span className="font-bold text-sm">{streak}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  {streak} day streak! Keep it up!
                </TooltipContent>
              </Tooltip>
            )}

            {/* Theme toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                >
                  <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Toggle theme</TooltipContent>
            </Tooltip>

            {/* Settings */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href="/settings">
                  <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4" />
                    <span className="sr-only">Settings</span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Settings</TooltipContent>
            </Tooltip>

            {/* Auth (renders nothing when Clerk isn't configured) */}
            <AuthButtons />

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border lg:hidden"
        >
          <div className="container mx-auto grid grid-cols-2 gap-1 px-2 py-3 sm:px-4">
            {[...mainLinks, ...moreLinks].map(({ href, label }) => {
              const Icon = ICONS[href];
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={href === current ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex min-h-12 items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors',
                    href === current
                      ? 'bg-primary-600 text-white'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <Icon aria-hidden className="h-5 w-5 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
