import { describe, expect, it } from 'vitest';
import type { Booking, GymClass } from '../schemas/class-schema';
import {
  DEFAULT_AGENDA_FILTER,
  classesForDay,
  groupByDay,
  groupByPeriod,
  modalityOptions,
  upcomingBookedClasses,
} from './agenda';

// Horários locais (sem fuso): o agrupamento por período usa o relógio do navegador.
function gymClass(id: string, name: string, startsAt: string): GymClass {
  const start = new Date(startsAt);
  return {
    id,
    name,
    description: null,
    instructor: null,
    unit: { id: 'u1', name: 'Principal' },
    room: null,
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + 3_600_000).toISOString(),
    durationMinutes: 60,
    capacity: 10,
    bookedCount: 0,
    availableSpots: 10,
    cancellableUntil: start.toISOString(),
  };
}

const yoga = gymClass('y', 'Yoga', '2026-11-26T07:00:00');
const spinning = gymClass('s', 'Spinning', '2026-11-26T12:15:00');
const pilates = gymClass('p', 'Pilates', '2026-11-27T09:00:00');
const classes = [yoga, spinning, pilates];

describe('agenda', () => {
  it('lista as modalidades sem repetir, em ordem alfabética', () => {
    expect(modalityOptions([...classes, yoga])).toEqual(['Pilates', 'Spinning', 'Yoga']);
  });

  it('filtra pelo dia, pela modalidade e pelo período', () => {
    expect(classesForDay(classes, '2026-11-26', DEFAULT_AGENDA_FILTER)).toEqual([yoga, spinning]);
    expect(classesForDay(classes, '2026-11-26', { modality: 'Yoga', period: 'all' })).toEqual([
      yoga,
    ]);
    expect(classesForDay(classes, '2026-11-26', { modality: '', period: 'evening' })).toEqual([
      spinning,
    ]);
  });

  it('divide em Manhã e Tarde e noite a partir do meio-dia, sem grupos vazios', () => {
    expect(groupByPeriod([yoga, spinning]).map(({ period }) => period)).toEqual([
      'morning',
      'evening',
    ]);
    expect(groupByPeriod([spinning]).map(({ period }) => period)).toEqual(['evening']);
  });

  it('agrupa por dia mantendo a ordem', () => {
    expect(groupByDay([yoga, spinning, pilates])).toEqual([
      { day: '2026-11-26', classes: [yoga, spinning] },
      { day: '2026-11-27', classes: [pilates] },
    ]);
  });

  describe('upcomingBookedClasses', () => {
    const booking = (cls: GymClass): Booking => ({
      id: `b-${cls.id}`,
      bookedAt: cls.startsAt,
      attended: null,
      class: cls,
    });
    const now = new Date('2026-11-26T08:00:00');
    const bookings = [booking(pilates), booking(yoga), booking(spinning)];

    it('mostra só as futuras, da mais próxima para a mais distante', () => {
      expect(upcomingBookedClasses(bookings, [], new Map(), now)).toEqual([spinning, pilates]);
    });

    it('tira a cancelada e põe a recém-reservada antes da recarga', () => {
      const zumba = gymClass('z', 'Zumba', '2026-11-27T19:00:00');
      const changes = new Map([
        ['p', false],
        ['z', true],
      ]);
      expect(upcomingBookedClasses(bookings, [zumba], changes, now)).toEqual([spinning, zumba]);
    });

    it('usa a aula da janela carregada, com as vagas atualizadas', () => {
      const fresher = { ...spinning, bookedCount: 5 };
      expect(upcomingBookedClasses(bookings, [fresher], new Map(), now)[0]).toBe(fresher);
    });
  });
});
