import { practiceLines } from '@/lib/openings/lines';
import { GameDetail } from './GameDetail';

export default function GameDetailPage() {
  return <GameDetail lines={practiceLines()} />;
}
