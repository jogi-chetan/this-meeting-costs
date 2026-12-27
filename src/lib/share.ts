import { calculateCost, money, summarize, timeLabel } from './model';
import type { Receipt } from './receipt';

export type ShareSummary = {
  cost: string;
  currency: string;
  duration: string;
  attendees: number;
  url: string;
};

// Public exports deliberately omit role names, individual rates and profile.
export function shareSummary(r: Receipt, pageUrl: string): ShareSummary {
  const s = summarize(r.groups);
  const url = new URL(pageUrl);
  url.search = '';
  url.hash = '';
  return {
    cost: money(calculateCost(s.hourly, r.elapsedMs), r.currency, r.locale),
    currency: r.currency,
    duration: timeLabel(r.elapsedMs),
    attendees: s.attendees,
    url: url.href,
  };
}

export function shareMessage(s: ShareSummary) {
  return `This meeting cost an estimated ${s.cost} (${s.currency}) in ${s.duration} with ${s.attendees} ${s.attendees === 1 ? 'person' : 'people'}. Hope we aligned. This could've been an email.`;
}

export function shareCaption(s: ShareSummary) {
  return shareMessage(s) + '\n' + s.url;
}

// These open destinations, not prefilled text-only shares. A browser cannot
// force a specific native sharing target or attach a local file to a web composer.
export const shareTargets = {
  x: { label: 'X / Twitter', url: 'https://x.com/compose/post' },
  whatsapp: { label: 'WhatsApp', url: 'https://web.whatsapp.com/' },
  linkedin: { label: 'LinkedIn', url: 'https://www.linkedin.com/feed/' },
  facebook: { label: 'Facebook', url: 'https://www.facebook.com/' },
  instagram: { label: 'Instagram', url: 'https://www.instagram.com/' },
} as const;
export type ShareTarget = keyof typeof shareTargets;

// A square, social-friendly graphic. Render locally with only aggregate data.
export async function shareCardPng(s: ShareSummary): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available.');
  const ink = '#20221f', paper = '#fffdf4', amber = '#ffb64d';
  const center = (v: string, y: number, max = 896) => ctx.fillText(v, 540, y, max);
  ctx.fillStyle = '#eae8df'; ctx.fillRect(0, 0, 1080, 1080);
  ctx.fillStyle = paper; ctx.fillRect(48, 48, 984, 984);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.font = '600 28px "IBM Plex Mono", monospace'; center('DEPARTMENT OF UNNECESSARY MEETINGS', 118);
  ctx.font = '700 62px Inter, sans-serif'; center('This could’ve been', 218); center('an email.', 286);

  ctx.fillStyle = ink; ctx.fillRect(92, 334, 896, 330);
  ctx.fillStyle = '#131811'; ctx.fillRect(112, 354, 856, 290);
  ctx.fillStyle = '#d7d8cb';
  ctx.font = '400 24px "IBM Plex Mono", monospace'; center(`ESTIMATED MEETING FARE / ${s.currency}`, 408, 800);
  ctx.fillStyle = amber;
  ctx.font = '600 106px "IBM Plex Mono", monospace'; center(s.cost, 532, 800);
  ctx.strokeStyle = '#454c3e'; ctx.setLineDash([8, 7]); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(144, 560); ctx.lineTo(936, 560); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#e5e7d9'; ctx.font = '500 32px "IBM Plex Mono", monospace';
  center(`${s.duration}  ·  ${s.attendees} ${s.attendees === 1 ? 'person' : 'people'}`, 616, 800);

  ctx.fillStyle = ink; ctx.font = '700 46px Inter, sans-serif'; center('OFFICIAL INCIDENT REPORT', 757);
  ctx.fillStyle = '#5f6258'; ctx.font = '400 24px Inter, sans-serif'; center('Estimated labor cost · Not actual financial loss', 804);
  ctx.strokeStyle = '#b8b8ac'; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(92, 854); ctx.lineTo(988, 854); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#a03830'; ctx.font = '600 29px "IBM Plex Mono", monospace'; center('SHOULD HAVE BEEN AN EMAIL', 919);
  ctx.fillStyle = '#5f6258'; ctx.font = '400 23px "IBM Plex Mono", monospace'; center(s.url.replace(/^https?:\/\//, ''), 966);
  return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not create share image.')), 'image/png'));
}
