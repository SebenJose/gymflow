// Conteúdo das ilustrações da landing (hero e destaque da ficha). São desenhos de interface, marcados
// como decorativos (aria-hidden): não representam dados de uma academia real.

export type MockExercise = {
  name: string;
  prescription: string;
  isDone: boolean;
};

export const MOCK_WORKOUT = {
  title: 'Treino A · Peito e tríceps',
  subtitle: 'Montado por Rafael · atualizado ontem',
  progressLabel: '3/5',
  // Largura fixa da barra (3 de 5): classe literal para o Tailwind gerar.
  progressWidthClass: 'w-[60%]',
} as const;

export const MOCK_EXERCISES: readonly MockExercise[] = [
  { name: 'Supino reto', prescription: '4 × 10 · 40 kg', isDone: true },
  { name: 'Crucifixo inclinado', prescription: '3 × 12 · 14 kg', isDone: true },
  { name: 'Tríceps na polia', prescription: '3 × 12 · 25 kg', isDone: true },
  { name: 'Paralelas', prescription: '3 × até a falha', isDone: false },
];

export const MOCK_NEXT_CLASS = {
  title: 'Spinning · 18:30',
  occupancyLabel: '18 de 20',
  occupancyWidthClass: 'w-[90%]',
} as const;

export const MOCK_WORKOUT_DONE = {
  title: 'Treino A concluído',
  subtitle: '8 de 8 exercícios',
} as const;
