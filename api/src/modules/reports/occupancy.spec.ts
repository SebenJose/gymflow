import { type OccupancySession, summarizeOccupancy } from './occupancy.js';

// 21:30 UTC = 18:30 em São Paulo.
const session = (
  name: string,
  day: number,
  bookedCount: number,
  capacity = 20,
  utcTime = '21:30',
): OccupancySession => ({
  name,
  startsAt: new Date(`2026-11-${String(day).padStart(2, '0')}T${utcTime}:00Z`),
  capacity,
  bookedCount,
});

describe('summarizeOccupancy', () => {
  it('sem aulas, não há média nem dica', () => {
    expect(summarizeOccupancy([])).toEqual({ averagePercent: null, modalities: [], tip: null });
  });

  it('calcula a média geral e por modalidade, a mais ocupada primeiro', () => {
    const summary = summarizeOccupancy([
      session('Yoga', 10, 10),
      session('Spinning', 10, 18),
      session('Spinning', 11, 20),
    ]);

    expect(summary.averagePercent).toBe(80);
    expect(summary.modalities).toEqual([
      { name: 'Spinning', percent: 95 },
      { name: 'Yoga', percent: 50 },
    ]);
    expect(summary.tip).toBeNull();
  });

  it('turma lotada em 3 dias ou mais sugere abrir outra, com o horário da academia', () => {
    const summary = summarizeOccupancy([
      session('Spinning', 10, 20),
      session('Spinning', 11, 20),
      session('Spinning', 12, 20),
      session('Spinning', 12, 20, 20, '11:00'),
    ]);

    expect(summary.tip).toBe(
      'Spinning das 18:30 lotou em 3 dos últimos 7 dias. Considere abrir outra turma.',
    );
  });

  it('a mesma modalidade em horários diferentes não soma lotação', () => {
    const summary = summarizeOccupancy([
      session('Spinning', 10, 20),
      session('Spinning', 11, 20),
      session('Spinning', 12, 20, 20, '11:00'),
    ]);

    expect(summary.tip).toBeNull();
  });

  it('sem lotação, a modalidade abaixo de 30% sugere rever os horários', () => {
    const summary = summarizeOccupancy([session('Yoga', 10, 15), session('Pilates', 10, 5)]);

    expect(summary.tip).toBe(
      'Pilates ficou com 25% de ocupação nos últimos 7 dias. Considere rever os horários.',
    );
  });

  it('a lotação tem prioridade sobre a baixa ocupação', () => {
    const full = [10, 11, 12].map((day) => session('Spinning', day, 20));
    const summary = summarizeOccupancy([...full, session('Pilates', 10, 1)]);

    expect(summary.tip).toMatch(/^Spinning das 18:30/);
  });
});
