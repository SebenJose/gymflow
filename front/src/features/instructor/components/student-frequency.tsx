import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { RECENT_WINDOW_DAYS } from '../utils/student-activity';

type StudentFrequencyProps = {
  // Dias com treino nos últimos 30.
  days: number;
  // Aluno sem treinar há dias: a barra fica vermelha, como o "Último treino" da linha.
  isAlert: boolean;
};

// Escala do protótipo: 20 dias de treino em 30 enchem a barra (cerca de 5 por semana).
// Contra os 30 dias da janela, quem treina bem ficaria com a barra pela metade.
const FULL_BAR_DAYS = 20;

// <progress> estilizado por classes, sem style inline.
const BAR_CLASSES =
  'h-1.5 w-full max-w-[170px] appearance-none overflow-hidden rounded-full border-0 bg-background [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-background [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:rounded-full';

const VALUE_CLASSES = {
  ok: '[&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary',
  alert: '[&::-webkit-progress-value]:bg-danger [&::-moz-progress-bar]:bg-danger',
} as const;

export function StudentFrequency({ days, isAlert }: StudentFrequencyProps): ReactElement {
  return (
    <div className="flex w-40 items-center gap-2.5 xl:w-[200px]">
      {/* A barra usa a escala de 20 dias e só ilustra; o leitor de tela lê o número com a janela. */}
      <progress
        aria-hidden="true"
        value={Math.min(days, FULL_BAR_DAYS)}
        max={FULL_BAR_DAYS}
        className={cn(BAR_CLASSES, VALUE_CLASSES[isAlert ? 'alert' : 'ok'])}
      />
      <span className="text-[13px] font-semibold text-muted">
        <span aria-hidden="true">{days}×</span>
        <span className="sr-only">
          {days} dias com treino nos últimos {RECENT_WINDOW_DAYS}
        </span>
      </span>
    </div>
  );
}
