import type { CompleteExerciseFormValues } from '../schemas/complete-exercise-form-schema';
import type { Exercise } from '../schemas/workout-schema';

// Corpo de POST .../completions. Sem ele, a API grava as séries prescritas.
export type CompleteExerciseBody = {
  completedSets: { reps: number; loadKg: number | null }[];
  notes: string | null;
};

// Mesmo formato de digitação brasileiro (32,5), já que o campo aceita vírgula.
function formatLoad(loadKg: number | null): string {
  return loadKg === null ? '' : String(loadKg).replace('.', ',');
}

// O formulário começa com o que a ficha prescreve: o aluno só ajusta o que fez diferente.
export function toCompleteExerciseDefaults(exercise: Exercise): CompleteExerciseFormValues {
  return {
    sets: Array.from({ length: exercise.sets }, () => ({
      done: false,
      reps: String(exercise.reps),
      loadKg: formatLoad(exercise.loadKg),
    })),
    notes: '',
  };
}

// Vão as séries marcadas como feitas; sem nenhuma marcada, todas (o aluno concluiu direto).
// O schema já validou o formato, então o Number aqui é seguro.
export function toCompleteExerciseBody(values: CompleteExerciseFormValues): CompleteExerciseBody {
  const marked = values.sets.filter((set) => set.done);
  const sets = marked.length > 0 ? marked : values.sets;
  return {
    completedSets: sets.map((set) => ({
      reps: Number(set.reps),
      loadKg: set.loadKg === '' ? null : Number(set.loadKg.replace(',', '.')),
    })),
    notes: values.notes === '' ? null : values.notes,
  };
}
