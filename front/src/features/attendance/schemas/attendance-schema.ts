import { z } from 'zod';

// Espelha AttendanceHistoryResponseDto (api/src/modules/attendance/dto). Só os campos que a tela usa.

const attendedClassSchema = z.object({
  id: z.string(),
  attended: z.boolean().nullable(),
  class: z.object({
    id: z.string(),
    name: z.string(),
    startsAt: z.iso.datetime(),
    instructor: z.object({ id: z.string(), name: z.string() }).nullable(),
    room: z.string().nullable(),
  }),
});

export const attendanceHistorySchema = z.object({
  classes: z.array(attendedClassSchema),
});

export type AttendedClass = z.infer<typeof attendedClassSchema>;
export type AttendanceHistory = z.infer<typeof attendanceHistorySchema>;
