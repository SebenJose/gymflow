'use client';

import { useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import { useAsync } from '@/lib/use-async';
import { buildWeekGrid, nextClassToday, type WeekGrid } from '../lib/week-grid';
import { addDays, formatWeekLabel, startOfWeek, toLocalDayKey, weekFetchRange } from '../lib/week';
import type { GymClass } from '../schemas/class-schema';
import { listClasses } from '../services/classes-service';
import { useNow } from './use-now';

const WEEK_LENGTH_DAYS = 7;
// Valor do filtro de unidade que lista as aulas de todas as unidades.
export const ALL_UNITS = '';

type WeekQuery = { weekStart: string; unitId: string };
type WeekData = WeekQuery & { classes: GymClass[] };

export type UseStaffWeekResult = {
  weekLabel: string;
  // undefined enquanto a semana e a unidade escolhidas não foram carregadas.
  grid: WeekGrid | undefined;
  highlightedClassId: string | undefined;
  error: ApiError | undefined;
  reload: () => void;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  unitId: string;
  changeUnit: (unitId: string) => void;
};

async function loadWeek(query: WeekQuery): Promise<WeekData> {
  const unitFilter = query.unitId === ALL_UNITS ? undefined : query.unitId;
  const classes = await listClasses(weekFetchRange(query.weekStart), unitFilter);
  return { ...query, classes };
}

// Semana exibida na gestão de aulas. Trocar de semana ou de unidade chama reload() no mesmo
// handler do setState, e os dados só valem se forem da semana e da unidade atuais.
export function useStaffWeek(): UseStaffWeekResult {
  const [query, setQuery] = useState<WeekQuery>(() => ({
    // Mesmo fuso de `today` e das colunas da grade (o do navegador).
    weekStart: startOfWeek(toLocalDayKey(new Date().toISOString())),
    unitId: ALL_UNITS,
  }));
  const { data, error, reload } = useAsync(() => loadWeek(query));
  const now = useNow();
  const today = toLocalDayKey(now.toISOString());

  const isCurrent = data?.weekStart === query.weekStart && data.unitId === query.unitId;
  const classes = isCurrent ? data.classes : undefined;

  const changeQuery = (next: WeekQuery): void => {
    setQuery(next);
    reload();
  };
  const changeWeek = (days: number): void =>
    changeQuery({ ...query, weekStart: addDays(query.weekStart, days) });

  return {
    weekLabel: formatWeekLabel(query.weekStart),
    grid: classes === undefined ? undefined : buildWeekGrid(classes, query.weekStart, today),
    highlightedClassId: classes === undefined ? undefined : nextClassToday(classes, today, now),
    error,
    reload,
    goToPreviousWeek: () => changeWeek(-WEEK_LENGTH_DAYS),
    goToNextWeek: () => changeWeek(WEEK_LENGTH_DAYS),
    unitId: query.unitId,
    changeUnit: (unitId) => changeQuery({ ...query, unitId }),
  };
}
