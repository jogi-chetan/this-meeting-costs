import { calculateCost, money, summarize, timeLabel, type ValidGroup } from './model';

export type Receipt = { groups: ValidGroup[]; currency: string; locale: string; profile: string; elapsedMs: number };
export function receiptText(r: Receipt) {
  const fmt = (n: number) => money(n, r.currency, r.locale);
  const s = summarize(r.groups);
  return [
    'THIS MEETING COSTS.', 'Estimated labor cost', `Rate profile: ${r.profile} (${r.currency})`,
    `Duration: ${timeLabel(r.elapsedMs)} · Attendees: ${s.attendees}`, '',
    ...r.groups.map(g => `${g.count} × ${g.designation} · ${fmt(calculateCost(g.count*g.rate, r.elapsedMs))}`),
    '', `TOTAL: ${fmt(calculateCost(s.hourly, r.elapsedMs))}`, 'Hope we aligned.',
    'Line amounts rounded independently.', 'Estimate based on configured rates; not actual financial loss.'
  ].join('\n');
}

export async function receiptPng(r: Receipt): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  const width = 760, padding = 44;
  const height = 420 + r.groups.length * 74;
  canvas.width = width * 2; canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available.');
  ctx.scale(2, 2);
  ctx.fillStyle = '#fffdf4'; ctx.fillRect(0,0,width,height);
  ctx.fillStyle = '#252622';
  const fmt = (n: number) => money(n,r.currency,r.locale);
  const s = summarize(r.groups);
  const text = (v: string, x: number, y: number, max = width-padding*2) => {
    ctx.fillText(v,x,y,max);
  };
  const rule = (y:number) => {
    ctx.strokeStyle = '#77786e'; ctx.lineWidth = 1; ctx.setLineDash([5,5]);
    ctx.beginPath();ctx.moveTo(padding,y);ctx.lineTo(width-padding,y);ctx.stroke();ctx.setLineDash([]);
  };
  ctx.textAlign = 'center';
  ctx.font = '700 30px Inter, sans-serif'; text('THIS MEETING COSTS.',width/2,52);
  ctx.font = '400 19px "IBM Plex Mono", monospace'; text('ESTIMATED MEETING RECEIPT',width/2,82);
  text(`${r.profile} / ${r.currency}`,width/2,111);
  text(`${s.attendees} people · ${timeLabel(r.elapsedMs)}`,width/2,140);
  rule(159);
  let y = 192;
  for (const g of r.groups) {
    ctx.textAlign='left'; ctx.font='600 21px Inter, sans-serif';
    text(`${g.count} × ${g.designation}`,padding,y,width-padding*2);
    ctx.font='400 20px "IBM Plex Mono", monospace'; text(`${fmt(g.rate)} / hr per person`,padding,y+28,340);
    ctx.textAlign='right'; text(fmt(calculateCost(g.count*g.rate,r.elapsedMs)),width-padding,y+28,285);
    y += 74;
  }
  rule(y-10);
  ctx.textAlign='center'; ctx.font='400 20px "IBM Plex Mono", monospace'; text('TOTAL ESTIMATED COST',width/2,y+30);
  ctx.font='600 53px "IBM Plex Mono", monospace'; text(fmt(calculateCost(s.hourly,r.elapsedMs)),width/2,y+93);
  ctx.font='700 25px Inter, sans-serif'; text('Hope we aligned.',width/2,y+139);
  ctx.font='400 17px Inter, sans-serif'; text('Line amounts rounded independently.',width/2,y+173);
  text('Configured rates · Not actual financial loss',width/2,y+195);
  // A paper edge, not a machine-readable barcode.
  ctx.fillStyle = '#e6e2d6';
  for(let x=0; x<width; x+=20){ ctx.beginPath();ctx.moveTo(x,height);ctx.lineTo(x+10,height-9);ctx.lineTo(x+20,height);ctx.fill(); }
  return await new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not create receipt.')), 'image/png'));
}
