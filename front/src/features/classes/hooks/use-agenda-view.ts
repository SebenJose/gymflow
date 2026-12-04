import { useState } from 'react';
import { DEFAULT_AGENDA_FILTER, type AgendaFilter, type AgendaTab } from '../lib/agenda';

export type UseAgendaViewResult = {
  tab: AgendaTab;
  selectedDay: string;
  filter: AgendaFilter;
  changeTab: (tab: AgendaTab) => void;
  selectDay: (day: string) => void;
  changeFilter: (filter: AgendaFilter) => void;
};

// Estado só de tela da agenda: aba, dia da faixa (começa em hoje) e filtros.
export function useAgendaView(academyToday: string): UseAgendaViewResult {
  const [tab, setTab] = useState<AgendaTab>('agenda');
  const [selectedDay, setSelectedDay] = useState(academyToday);
  const [filter, setFilter] = useState<AgendaFilter>(DEFAULT_AGENDA_FILTER);
  return {
    tab,
    selectedDay,
    filter,
    changeTab: setTab,
    selectDay: setSelectedDay,
    changeFilter: setFilter,
  };
}
