import { describe, expect, it } from 'vitest';
import { shareCaption, shareTargets, shareSummary } from '../../src/lib/share';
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
  it('has five safe, explicit platform destinations with no receipt data in the URL',()=>{
    expect(Object.keys(shareTargets)).toEqual(['x','whatsapp','linkedin','facebook','instagram']);
    for(const target of Object.values(shareTargets)){
      const url=new URL(target.url);
      expect(url.protocol).toBe('https:');
      expect(url.search).toBe('');
    }
  });
});
