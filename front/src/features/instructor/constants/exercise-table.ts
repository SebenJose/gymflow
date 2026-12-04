import { CONTROL_BASE_CLASSES } from '@/components/ui/input';

// Colunas da tabela de exercícios no desktop. Cabeçalho e linhas usam a mesma grade.
export const EXERCISE_TRACK_CLASSES =
  'xl:grid-cols-[36px_minmax(0,2.2fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,1.6fr)_36px]';

export const ICON_BUTTON_CLASSES =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40';

export const ICON_BUTTON_DANGER_CLASSES =
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-danger transition-colors hover:bg-danger/10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40';

// Campos de uma linha de exercício (nome, números e observação) com a mesma altura.
export const EXERCISE_INPUT_CLASSES = `${CONTROL_BASE_CLASSES} h-10`;
