import { toAcademyDay } from '@/lib/academy-time';
import type { ActivitySources } from './recent-activity';

/** Só as atividades a partir de `from` (AAAA-MM-DD): o período escolhido no seletor. */
export function sliceActivity(sources: ActivitySources, from: string): ActivitySources {
  return {
    completions: sources.completions.filter((completion) => completion.completedOn >= from),
    sessions: sources.sessions.filter(
      (session) => toAcademyDay(new Date(session.startedAt)) >= from,
    ),
    classes: sources.classes.filter(
      (attended) => toAcademyDay(new Date(attended.class.startsAt)) >= from,
    ),
  };
}
