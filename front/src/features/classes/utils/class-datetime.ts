const PAD_LENGTH = 2;
const MINUTES_PER_HOUR = 60;
const OFFSET_SEPARATOR = ':';

function pad(value: number): string {
  return String(value).padStart(PAD_LENGTH, '0');
}

// AAAA-MM-DD + HH:mm lidos como horário local (new Date sem offset já assume o fuso do navegador).
// Devolve undefined se o texto não formar uma data válida.
export function parseLocalDateTime(date: string, time: string): Date | undefined {
  const parsed = new Date(`${date}T${time}:00`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

// A API espera ISO 8601 com o offset do fuso do navegador (ex.: -03:00), não UTC (Z).
export function toIsoWithLocalOffset(date: Date): string {
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absoluteOffset = Math.abs(offsetMinutes);
  const offsetHours = pad(Math.floor(absoluteOffset / MINUTES_PER_HOUR));
  const offsetMins = pad(absoluteOffset % MINUTES_PER_HOUR);
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}${OFFSET_SEPARATOR}${pad(date.getMinutes())}${OFFSET_SEPARATOR}${pad(date.getSeconds())}`;
  return `${day}T${time}${sign}${offsetHours}${OFFSET_SEPARATOR}${offsetMins}`;
}

// Hora (HH:mm) de um instante ISO, no fuso do navegador, para preencher o campo de horário na edição.
export function toLocalTimeInput(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  return `${pad(date.getHours())}${OFFSET_SEPARATOR}${pad(date.getMinutes())}`;
}
