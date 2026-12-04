const WEEKDAY_FORMAT = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const FULL_DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export type DayChip = {
  day: string;
  // "Qua" (faixa larga) e "Q" (celular), como no protótipo.
  weekday: string;
  initial: string;
  dayNumber: string;
  // Nome completo para o leitor de tela: "quarta-feira, 25 de novembro".
  label: string;
};

// AAAA-MM-DD lido como horário local, como em lib/week.
function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00`);
}

export function toDayChip(day: string): DayChip {
  const date = parseIsoDate(day);
  const short = WEEKDAY_FORMAT.format(date).replace('.', '');
  const weekday = `${short.charAt(0).toUpperCase()}${short.slice(1)}`;
  return {
    day,
    weekday,
    initial: weekday.charAt(0),
    dayNumber: String(date.getDate()),
    label: FULL_DATE_FORMAT.format(date),
  };
}
