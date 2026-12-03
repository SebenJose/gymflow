import { monthRange, occupancyPeriod, upcomingWindowEnd } from './overview-period.js';

describe('overview-period', () => {
  it('mês corrente e anterior, com o fim exclusivo', () => {
    expect(monthRange('2026-12-03')).toEqual({
      previousStart: '2026-11-01',
      start: '2026-12-01',
      nextStart: '2027-01-01',
    });
    expect(monthRange('2026-01-31').previousStart).toBe('2025-12-01');
  });

  it('janelas de 7 dias', () => {
    expect(occupancyPeriod('2026-12-03')).toEqual({ from: '2026-11-27', to: '2026-12-03' });
    expect(upcomingWindowEnd('2026-12-03')).toBe('2026-12-10');
  });
});
