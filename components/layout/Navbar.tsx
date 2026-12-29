'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  BookOpen,
  Puzzle,
  Swords,
  Trophy,
  BarChart3,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  Flame,
  History,
  Wand2,
  Compass,
} from 'lucide-react';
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
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/lessons', label: 'Learn', icon: BookOpen },
  { href: '/guides', label: 'Guides', icon: Compass },
  { href: '/puzzles', label: 'Puzzles', icon: Puzzle },
  { href: '/play', label: 'Play', icon: Swords },
  { href: '/analysis', label: 'Analysis', icon: Wand2 },
  { href: '/games', label: 'Games', icon: History },
  { href: '/study', label: 'Study', icon: Trophy },
  { href: '/dashboard', label: 'Progress', icon: BarChart3 },
];

const isCurrent = (href: string, pathname: string | null) =>
  pathname === href || !!pathname?.startsWith(href + '/') || (href === '/play' && pathname === '/two-player');

export function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user } = useUserStore();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const streak = user?.stats.currentStreak || 0;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" aria-label="Chess Reinforced, home" className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8" />
            <span className="hidden font-display text-lg font-extrabold tracking-[-0.04em] sm:inline">
              Chess Reinforced
            </span>
          </Link>

          {/* Desktop Navigation — only at lg+, where all the labelled links fit.
              Between md and lg the bar used to overflow horizontally, so the
              fully-labelled mobile menu covers everything below lg instead. */}
          <div className="hidden h-full lg:flex items-stretch">
            {navItems.map((item) => {
              const isActive = isCurrent(item.href, pathname);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex items-center px-3.5 text-[0.95rem] font-medium transition-colors',
                    'after:absolute after:inset-x-3.5 after:bottom-0 after:h-1 after:origin-left after:bg-signal after:transition-transform after:duration-200',
                    isActive
                      ? 'text-foreground after:scale-x-100'
                      : 'text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-100'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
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
        <div id="mobile-nav-menu" className="lg:hidden border-t border-border">
          <div className="container mx-auto px-4 py-4 space-y-2">
            {navItems.map((item) => {
              const isActive = isCurrent(item.href, pathname);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
