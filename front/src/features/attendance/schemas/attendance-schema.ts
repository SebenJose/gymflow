import { z } from 'zod';

// Espelha AttendanceHistoryResponseDto (api/src/modules/attendance/dto). Só os campos que a tela usa.

export const attendanceSummarySchema = z.object({
  totalClasses: z.number(),
  attended: z.number(),
  missed: z.number(),
  notRecorded: z.number(),
  attendancePercent: z.number().nullable(),
});

const attendedClassSchema = z.object({
  id: z.string(),
  attended: z.boolean().nullable(),
  class: z.object({
    id: z.string(),
    name: z.string(),
    startsAt: z.iso.datetime(),
    instructor: z.object({ id: z.string(), name: z.string() }).nullable(),
  }),
});

export const attendanceHistorySchema = z.object({
  summary: attendanceSummarySchema,
  classes: z.array(attendedClassSchema),
});

export type AttendanceSummary = z.infer<typeof attendanceSummarySchema>;
export type AttendedClass = z.infer<typeof attendedClassSchema>;
export type AttendanceHistory = z.infer<typeof attendanceHistorySchema>;
