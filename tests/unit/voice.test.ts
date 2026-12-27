import { expect, it } from 'vitest';
import { meterQuip } from '../../src/lib/voice';
it('uses state-specific quips and restrained time milestones', () => {
  expect(meterQuip('ready', 0)).toContain('agenda');
  expect(meterQuip('running', 999)).toContain('mute');
  expect(meterQuip('running', 59_999)).toBe(meterQuip('running', 0));
  expect(meterQuip('running', 300_000)).toContain('quick sync');
  expect(meterQuip('paused', 900_000)).toContain('paused');
  expect(meterQuip('ended', 0)).toContain('Action items');
});
