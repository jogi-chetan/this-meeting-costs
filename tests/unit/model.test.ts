import { describe, expect, it } from 'vitest';
import { calculateCost, MeetingTimer, parseGroup, summarize, timeLabel } from '../../src/lib/model';
import { makePreset, countries, suggestedRate } from '../../src/lib/rates';
import { receiptText } from '../../src/lib/receipt';

function preset(name: 'Engineering'|'Sales'|'Leadership',country:'US'|'IN'='US') {
  let id=0;
  return makePreset(name,country,()=>++id).map(g=>parseGroup(g)!);
}
describe('role-based calculator',()=>{
  it('calculates the approved engineering example',()=>{
    const s=summarize(preset('Engineering'));
    expect(s.attendees).toBe(6);expect(s.hourly).toBe(675);expect(s.average).toBe(112.5);
    expect(calculateCost(s.hourly,1_800_000)).toBe(337.5);
  });
  it('calculates the sales example',()=>{
    const s=summarize(preset('Sales'));
    expect(s.attendees).toBe(10);expect(s.hourly).toBe(1090);
    expect(calculateCost(s.hourly,2_700_000)).toBe(817.5);
  });
  it('supports distinct, editable local rates',()=>{
    expect(countries.IN.currency).toBe('INR');
    expect(suggestedRate('Developer','IN')).toBe(1875);
    expect(summarize(preset('Engineering','IN')).hourly).toBe(16875);
  });
  it('rejects invalid and unsafe values, allows zero rates',()=>{
    const g={id:1,designation:'Developer',count:'3',rate:'0'};
    expect(parseGroup(g)?.rate).toBe(0);
    for(const count of ['0','-2','1.5','','1001','Infinity'])expect(parseGroup({...g,count})).toBeNull();
    for(const rate of ['','-1','1.234','1e5','Infinity','1000001'])expect(parseGroup({...g,rate})).toBeNull();
    expect(parseGroup({...g,designation:'  '})).toBeNull();
  });
  it('formats time without wrapping hours at 24',()=>expect(timeLabel(100*3600000+61000)).toBe('100:01:01'));
  it('itemizes receipt costs',()=>{
    const text=receiptText({groups:preset('Engineering'),currency:'USD',locale:'en-US',profile:'United States',elapsedMs:1_800_000});
    expect(text).toContain('3 × Developer · $112.50');expect(text).toContain('TOTAL: $337.50');
  });
});
describe('timestamp timer',()=>{
  it('counts time jumps, excludes pauses and freezes on end',()=>{
    let clock=100;const t=new MeetingTimer(()=>clock);
    t.start();clock+=30_000;expect(t.elapsed()).toBe(30_000);
    t.pause();clock+=60_000;expect(t.elapsed()).toBe(30_000);
    t.start();clock+=20_000;t.end();clock+=60_000;expect(t.elapsed()).toBe(50_000);
    t.reset();expect(t.elapsed()).toBe(0);expect(t.status).toBe('ready');
  });
  it('ignores invalid transitions and permits immediate pause/resume',()=>{
    let clock=0;const t=new MeetingTimer(()=>clock);
    t.end();expect(t.status).toBe('ready');
    t.start();t.pause();expect(t.status).toBe('paused');expect(t.elapsed()).toBe(0);
    t.start();clock=1000;t.start();expect(t.elapsed()).toBe(1000);
  });
});
