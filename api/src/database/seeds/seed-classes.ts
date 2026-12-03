import { ClassBooking } from '../../modules/classes/entities/class-booking.entity.js';
import { GymClass } from '../../modules/classes/entities/gym-class.entity.js';
import { SEED_CLASSES } from './seed-activities.js';
import { pick, type SeedContext } from './seed-context.js';
import { addDays, atBusinessTime } from './seed-dates.js';

export async function seedClasses({ manager, today, users, units }: SeedContext): Promise<void> {
  for (const seed of SEED_CLASSES) {
    const gymClass = await manager.save(
      manager.create(GymClass, {
        name: seed.name,
        description: seed.description,
        instructorId: pick(users, seed.instructor).id,
        unitId: pick(units, seed.unit).id,
        room: seed.room,
        startsAt: atBusinessTime(addDays(today, seed.inDays), seed.time),
        durationMinutes: seed.durationMinutes,
        capacity: seed.capacity,
        bookedCount: seed.bookings.length,
      }),
    );
    await manager.save(
      seed.bookings.map(({ student, attended }) =>
        manager.create(ClassBooking, {
          classId: gymClass.id,
          studentId: pick(users, student).id,
          attended,
        }),
      ),
    );
  }
}
