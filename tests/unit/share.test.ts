import { describe, expect, it } from 'vitest';
import { shareCaption, shareLinks, shareSummary } from '../../src/lib/share';
import type { Receipt } from '../../src/lib/receipt';

const receipt: Receipt = {
  groups: [{designation:'Confidential VP',count:1,rate:200},{designation:'Secret developers',count:3,rate:75}],
  elapsedMs:3600000,currency:'USD',locale:'en-US',profile:'US'
};
describe('public meeting sharing',()=>{
  it('uses actual finished duration, aggregate total, and clean URL only',()=>{
    const summary=shareSummary(receipt,'https://thismeetingcosts.com/?private=secret#receipt');
    expect(summary).toEqual({cost:'$425.00',currency:'USD',duration:'01:00:00',attendees:4,url:'https://thismeetingcosts.com/'});
    const caption=shareCaption(summary);
    expect(caption).toContain('$425.00 (USD) in 01:00:00 with 4 people');
    expect(caption).not.toMatch(/Confidential|Secret|private|200|75/);
  });
  it('encodes each platform correctly including non-ASCII currency',()=>{
    const summary=shareSummary({...receipt,currency:'INR',locale:'en-IN'},'https://jogi-chetan.github.io/this-meeting-costs/');
    const links=shareLinks(summary);
    const x=new URL(links.x), wa=new URL(links.whatsapp), fb=new URL(links.facebook);
    expect(x.origin).toBe('https://twitter.com');
    expect(x.searchParams.get('text')).toContain('₹425.00');
    expect(x.searchParams.get('url')).toBe(summary.url);
    expect(wa.searchParams.get('text')).toBe(shareCaption(summary));
    expect([...fb.searchParams.entries()]).toEqual([['u',summary.url]]);
  });
});
