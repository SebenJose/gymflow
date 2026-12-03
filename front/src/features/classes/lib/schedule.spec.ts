import { describe, expect, it } from 'vitest';
import type { GymClass } from '../schemas/class-schema';
import { canCancelBooking, getReservationStatus } from './schedule';

const gymClass: GymClass = {
  id: 'c1',
  name: 'Spinning',
  description: null,
  instructor: null,
  unit: { id: 'u1', name: 'Unidade Principal' },
  room: null,
  startsAt: '2026-03-10T21:00:00.000Z',
  endsAt: '2026-03-10T21:45:00.000Z',
  durationMinutes: 45,
  capacity: 20,
  bookedCount: 18,
  availableSpots: 2,
  cancellableUntil: '2026-03-10T19:00:00.000Z',
};

describe('canCancelBooking', () => {
  it('permite cancelar até o prazo informado pela API', () => {
    expect(canCancelBooking(gymClass, new Date('2026-03-10T19:00:00.000Z'))).toBe(true);
  });

  it('não permite cancelar depois do prazo', () => {
    expect(canCancelBooking(gymClass, new Date('2026-03-10T19:00:01.000Z'))).toBe(false);
  });
});

describe('getReservationStatus', () => {
  const beforeStart = new Date('2026-03-10T20:00:00.000Z');

  it('aula reservada continua reservada perto do início', () => {
    expect(getReservationStatus(gymClass, true, beforeStart)).toBe('booked');
  });

  it('aula que já começou não tem ação', () => {
    expect(getReservationStatus(gymClass, true, new Date(gymClass.startsAt))).toBe('past');
  });

  it('aula sem vagas fica lotada para quem não reservou', () => {
    expect(getReservationStatus({ ...gymClass, availableSpots: 0 }, false, beforeStart)).toBe(
      'full',
    );
  });
});
