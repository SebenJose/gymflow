import { describe, expect, it } from 'vitest';
import type { GymClass } from '../schemas/class-schema';
import { buildWeekGrid, classesByDay, gridDayLabel, nextClassToday } from './week-grid';

// O vitest roda em America/Sao_Paulo (-03:00); a semana de 2026-03-09 começa na segunda.
const WEEK_START = '2026-03-09';
const WEDNESDAY = '2026-03-11';

function classAt(id: string, startsAt: string, durationMinutes = 60): GymClass {
  const start = new Date(startsAt);
  return {
    id,
    name: `Aula ${id}`,
    description: null,
    instructor: null,
    unit: { id: 'u1', name: 'Unidade Principal' },
    room: null,
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + durationMinutes * 60_000).toISOString(),
    durationMinutes,
    capacity: 20,
    bookedCount: 0,
    availableSpots: 20,
    cancellableUntil: start.toISOString(),
  };
}

const mondayMorning = classAt('seg-07', '2026-03-09T07:00:00-03:00');
const wednesdayMorning = classAt('qua-07', '2026-03-11T07:00:00-03:00');
const wednesdayNight = classAt('qua-18', '2026-03-11T18:30:00-03:00', 45);
const nextWeek = classAt('prox', '2026-03-16T07:00:00-03:00');

describe('gridDayLabel', () => {
  it('abrevia o dia da semana e mostra o dia do mês', () => {
    expect(gridDayLabel(WEDNESDAY)).toBe('Qua 11');
  });
});

describe('buildWeekGrid', () => {
  const grid = buildWeekGrid(
    [mondayMorning, wednesdayMorning, wednesdayNight, nextWeek],
    WEEK_START,
    WEDNESDAY,
  );

  it('monta uma linha por horário, em ordem, com as aulas no dia certo', () => {
    expect(grid.rows.map((row) => row.time)).toEqual(['07:00', '18:30']);
    expect(grid.rows[0]?.cells[0]).toEqual([mondayMorning]);
    expect(grid.rows[0]?.cells[2]).toEqual([wednesdayMorning]);
    expect(grid.rows[1]?.cells[2]).toEqual([wednesdayNight]);
    expect(grid.rows[1]?.cells[0]).toEqual([]);
  });

  it('vai de segunda a sábado sem aula no domingo e marca o dia de hoje', () => {
    expect(grid.days.map((day) => day.label)).toEqual([
      'Seg 9',
      'Ter 10',
      'Qua 11',
      'Qui 12',
      'Sex 13',
      'Sáb 14',
    ]);
    expect(grid.days.filter((day) => day.isToday).map((day) => day.date)).toEqual([WEDNESDAY]);
  });

  it('inclui o domingo quando há aula nele', () => {
    const sunday = classAt('dom', '2026-03-15T09:00:00-03:00');

    const withSunday = buildWeekGrid([sunday], WEEK_START, WEDNESDAY);

    expect(withSunday.days.at(-1)?.label).toBe('Dom 15');
    expect(withSunday.rows[0]?.cells[6]).toEqual([sunday]);
  });
});

describe('classesByDay', () => {
  it('lista só os dias com aula, na ordem dos horários', () => {
    const grid = buildWeekGrid([wednesdayNight, mondayMorning, wednesdayMorning], WEEK_START, '');

    expect(
      classesByDay(grid).map(({ day, classes }) => [day.label, classes.map(({ id }) => id)]),
    ).toEqual([
      ['Seg 9', ['seg-07']],
      ['Qua 11', ['qua-07', 'qua-18']],
    ]);
  });
});

describe('nextClassToday', () => {
  const classes = [wednesdayNight, wednesdayMorning, mondayMorning];

  it('escolhe a aula de hoje em andamento', () => {
    expect(nextClassToday(classes, WEDNESDAY, new Date('2026-03-11T07:30:00-03:00'))).toBe(
      'qua-07',
    );
  });

  it('depois que ela termina, passa para a próxima do dia', () => {
    expect(nextClassToday(classes, WEDNESDAY, new Date('2026-03-11T08:00:00-03:00'))).toBe(
      'qua-18',
    );
  });

  it('não destaca nada quando as aulas de hoje acabaram', () => {
    expect(nextClassToday(classes, WEDNESDAY, new Date('2026-03-11T20:00:00-03:00'))).toBe(
      undefined,
    );
  });
});
