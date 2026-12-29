export interface NextLesson {
  title: string;
  path: string;
  minutes: number;
}

/** What the server knows about a player's day. */
export interface TodayDTO {
  reviewsDue: number;
  /** Null once every lesson is finished. */
  nextLesson: NextLesson | null;
  /** ISO time; the browser decides whether that was today. */
  lastLessonAt: string | null;
}
