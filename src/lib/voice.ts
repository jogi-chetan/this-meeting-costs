import type { Status } from './model';

/** Deadpan asides, not announcements or claims about wasted money. */
export function meterQuip(status: Status, elapsedMs: number): string {
  if (status === 'ready') return 'The meter is ready. Is the agenda?';
  if (status === 'paused') return 'The clock is paused. Synergy can wait.';
  if (status === 'ended') return 'Congratulations. Action items were not included.';
  const minutes = elapsedMs / 60_000;
  if (minutes >= 60) return 'At this point, this meeting has its own meeting.';
  if (minutes >= 30) return 'We could always schedule a follow-up.';
  if (minutes >= 15) return 'Let’s circle back to why we’re here.';
  if (minutes >= 5) return 'This was supposed to be a quick sync.';
  if (minutes >= 1) return 'The cost of alignment is adding up.';
  return 'And we’re off. Someone is probably still on mute.';
}
