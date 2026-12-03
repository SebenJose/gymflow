import type { ReactElement } from 'react';
import type { Exercise } from '../schemas/workout-schema';

const VISIBLE_TAGS = 3;
const TAG_CLASSES = 'rounded-md bg-background px-2.5 py-1 text-[13px] text-muted';

type ExerciseTagsProps = {
  exercises: readonly Exercise[];
};

// Os três primeiros exercícios e "+N" para o resto, como no protótipo.
export function ExerciseTags({ exercises }: ExerciseTagsProps): ReactElement | null {
  if (exercises.length === 0) return null;
  const hidden = exercises.length - VISIBLE_TAGS;

  return (
    <ul aria-label="Exercícios da ficha" className="flex flex-wrap gap-2">
      {exercises.slice(0, VISIBLE_TAGS).map((exercise) => (
        <li key={exercise.id} className={TAG_CLASSES}>
          {exercise.name}
        </li>
      ))}
      {hidden > 0 ? (
        <li className={TAG_CLASSES} aria-label={`e mais ${hidden}`}>
          +{hidden}
        </li>
      ) : null}
    </ul>
  );
}
