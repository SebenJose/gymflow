import { z } from 'zod';
import { parseLocalDateTime } from '../utils/class-datetime';

// Limites espelham o DTO da API (create-class.dto.ts).
const CLASS_NAME_MAX_LENGTH = 80;
const CLASS_DESCRIPTION_MAX_LENGTH = 500;
export const CLASS_ROOM_MAX_LENGTH = 40;
export const CLASS_MIN_DURATION_MINUTES = 10;
export const CLASS_MAX_DURATION_MINUTES = 240;
export const CLASS_MIN_CAPACITY = 1;
export const CLASS_MAX_CAPACITY = 200;
const DEFAULT_DURATION_MINUTES = 60;
const DEFAULT_CAPACITY = 20;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const NAME_REQUIRED_MESSAGE = 'Informe o nome da aula.';
const NAME_TOO_LONG_MESSAGE = `O nome deve ter no máximo ${CLASS_NAME_MAX_LENGTH} caracteres.`;
const DESCRIPTION_TOO_LONG_MESSAGE = `A descrição deve ter no máximo ${CLASS_DESCRIPTION_MAX_LENGTH} caracteres.`;
const UNIT_REQUIRED_MESSAGE = 'Escolha a unidade da aula.';
const ROOM_TOO_LONG_MESSAGE = `A sala deve ter no máximo ${CLASS_ROOM_MAX_LENGTH} caracteres.`;
const DATE_REQUIRED_MESSAGE = 'Informe a data da aula.';
const TIME_REQUIRED_MESSAGE = 'Informe o horário da aula.';
const STARTS_AT_PAST_MESSAGE = 'A aula deve começar em um horário futuro.';
const DURATION_RANGE_MESSAGE = `A duração deve ficar entre ${CLASS_MIN_DURATION_MINUTES} e ${CLASS_MAX_DURATION_MINUTES} minutos.`;
const CAPACITY_RANGE_MESSAGE = `As vagas devem ficar entre ${CLASS_MIN_CAPACITY} e ${CLASS_MAX_CAPACITY}.`;

// Data e hora ficam separadas no formulário (inputs nativos); o instante ISO é montado no envio.
// A checagem de "futuro" roda no objeto inteiro: sem data/hora válidas ela só passa, e os erros dos campos aparecem.
export const classFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, NAME_REQUIRED_MESSAGE)
      .max(CLASS_NAME_MAX_LENGTH, NAME_TOO_LONG_MESSAGE),
    description: z.string().trim().max(CLASS_DESCRIPTION_MAX_LENGTH, DESCRIPTION_TOO_LONG_MESSAGE),
    instructorId: z.string(),
    unitId: z.string().min(1, UNIT_REQUIRED_MESSAGE),
    room: z.string().trim().max(CLASS_ROOM_MAX_LENGTH, ROOM_TOO_LONG_MESSAGE),
    date: z.string().min(1, DATE_REQUIRED_MESSAGE).regex(DATE_PATTERN, DATE_REQUIRED_MESSAGE),
    time: z.string().min(1, TIME_REQUIRED_MESSAGE).regex(TIME_PATTERN, TIME_REQUIRED_MESSAGE),
    durationMinutes: z
      .number({ error: DURATION_RANGE_MESSAGE })
      .int(DURATION_RANGE_MESSAGE)
      .min(CLASS_MIN_DURATION_MINUTES, DURATION_RANGE_MESSAGE)
      .max(CLASS_MAX_DURATION_MINUTES, DURATION_RANGE_MESSAGE),
    capacity: z
      .number({ error: CAPACITY_RANGE_MESSAGE })
      .int(CAPACITY_RANGE_MESSAGE)
      .min(CLASS_MIN_CAPACITY, CAPACITY_RANGE_MESSAGE)
      .max(CLASS_MAX_CAPACITY, CAPACITY_RANGE_MESSAGE),
  })
  .refine(
    (values) => {
      const startsAt = parseLocalDateTime(values.date, values.time);
      return startsAt === undefined || startsAt.getTime() > Date.now();
    },
    { path: ['time'], message: STARTS_AT_PAST_MESSAGE },
  );

export type ClassFormValues = z.infer<typeof classFormSchema>;

export const CLASS_FORM_DEFAULT_VALUES: ClassFormValues = {
  name: '',
  description: '',
  instructorId: '',
  unitId: '',
  room: '',
  date: '',
  time: '',
  durationMinutes: DEFAULT_DURATION_MINUTES,
  capacity: DEFAULT_CAPACITY,
};
