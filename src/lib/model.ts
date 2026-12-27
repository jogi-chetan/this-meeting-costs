export type Mode = 'quick' | 'detailed';
export type Status = 'ready' | 'running' | 'paused' | 'ended';
export type Group = { id: number; designation: string; count: string; rate: string };
export const MAX_GROUPS = 25;
export const MAX_COUNT = 1000;
export const MAX_RATE = 1_000_000;

// Rates are represented as decimal strings while editing. Validate before computing.
export function parseGroup(g: Group) {
  const count = Number(g.count);
  const rate = Number(g.rate);
  if (!g.designation.trim() || !/^\d+$/.test(g.count.trim()) ||
      !Number.isInteger(count) || count < 1 || count > MAX_COUNT ||
      !/^\d+(\.\d{1,2})?$/.test(g.rate.trim()) || !Number.isFinite(rate) ||
      rate < 0 || rate > MAX_RATE) return null;
  return { designation: g.designation.trim(), count, rate };
}
export type ValidGroup = NonNullable<ReturnType<typeof parseGroup>>;
export function summarize(groups: ValidGroup[]) {
  const attendees = groups.reduce((n, g) => n + g.count, 0);
  const hourly = groups.reduce((n, g) => n + g.count * g.rate, 0);
  return { attendees, hourly, minute: hourly / 60, average: attendees ? hourly / attendees : 0 };
}
export function calculateCost(hourly: number, elapsedMs: number) {
  return hourly * Math.max(0, elapsedMs) / 3_600_000;
}
export function timeLabel(ms: number) {
  const s = Math.floor(Math.max(0, ms) / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':');
}
export const money = (amount: number, currency: string, locale = 'en-US') =>
  new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);

export class MeetingTimer {
  status: Status = 'ready';
  private accumulated = 0;
  private startedAt: number | null = null;
  constructor(private now: () => number = Date.now) {}
  elapsed(): number {
    return this.accumulated + (this.startedAt === null ? 0 : Math.max(0, this.now() - this.startedAt));
  }
  start() {
    if (this.status !== 'ready' && this.status !== 'paused') return;
    this.startedAt = this.now();
    this.status = 'running';
  }
  pause() {
    if (this.status !== 'running') return;
    this.accumulated = this.elapsed();
    this.startedAt = null;
    this.status = 'paused';
  }
  end() {
    if (this.status !== 'running' && this.status !== 'paused') return;
    this.accumulated = this.elapsed();
    this.startedAt = null;
    this.status = 'ended';
  }
  reset() {
    this.accumulated = 0;
    this.startedAt = null;
    this.status = 'ready';
  }
}
