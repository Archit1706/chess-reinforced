import { RotateCcw, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Shown when a page's data couldn't be fetched. */
export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert" className="container mx-auto space-y-4 px-4 py-24 text-center">
      <WifiOff className="mx-auto h-8 w-8 text-muted-foreground" />
      <p className="text-muted-foreground">
        Couldn&apos;t load {what}. Check your connection and try again.
      </p>
      <Button variant="outline" onClick={onRetry}>
        <RotateCcw className="mr-2 h-4 w-4" />
        Try again
      </Button>
    </div>
  );
}
