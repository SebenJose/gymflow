import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getAcademyToday, toAcademyDay } from './academy-time';

describe('toAcademyDay', () => {
  it('ainda é o dia anterior antes da meia-noite de São Paulo', () => {
    expect(toAcademyDay(new Date('2026-03-10T02:59:59Z'))).toBe('2026-03-09');
  });

  it('já é o novo dia à meia-noite de São Paulo', () => {
    expect(toAcademyDay(new Date('2026-03-10T03:00:00Z'))).toBe('2026-03-10');
  });
});

describe('getAcademyToday', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('usa o dia da academia, não o do instante atual em UTC', () => {
    vi.setSystemTime(new Date('2026-03-10T02:30:00Z'));
    expect(getAcademyToday()).toBe('2026-03-09');
  });

  it('acompanha a virada do dia na academia', () => {
    vi.setSystemTime(new Date('2026-03-10T03:00:01Z'));
    expect(getAcademyToday()).toBe('2026-03-10');
  });
});
