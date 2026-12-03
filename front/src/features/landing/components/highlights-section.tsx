import type { ReactElement } from 'react';
import { LANDING_CONTAINER_CLASSES } from '../constants/landing-layout';
import { HighlightRow } from './highlight-row';
import { WorkoutChecklistMock } from './workout-checklist-mock';

export function HighlightsSection(): ReactElement {
  return (
    <section
      id="destaques"
      aria-label="Destaques"
      className={`py-20 md:py-[120px] ${LANDING_CONTAINER_CLASSES}`}
    >
      <HighlightRow
        title="O instrutor monta. O aluno executa e marca."
        description="Séries, repetições, carga e descanso ficam na ficha. A cada exercício concluído, o progresso aparece para os dois lados e alimenta o histórico de frequência."
        illustration={<WorkoutChecklistMock />}
        illustrationFirst
      />
    </section>
  );
}
