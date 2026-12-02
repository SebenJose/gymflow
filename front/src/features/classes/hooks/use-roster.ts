'use client';

import { useCallback, useRef, useState } from 'react';
import type { ApiError } from '@/lib/api-error';
import { toErrorMessage } from '@/lib/error-message';
import { useAsync } from '@/lib/use-async';
import { toast } from '@/stores/toast-store';
import type { RosterEntry } from '../schemas/class-schema';
import { listRoster, markAttendance } from '../services/classes-staff-service';

const ATTENDANCE_ERROR_TITLE = 'Não foi possível registrar a presença';
const ATTENDANCE_FALLBACK_MESSAGE = 'Tente novamente em instantes.';

export type UseRosterResult = {
  entries: RosterEntry[] | undefined;
  error: ApiError | undefined;
  reload: () => void;
  pendingIds: ReadonlySet<string>;
  setAttendance: (entry: RosterEntry, attended: boolean) => Promise<void>;
};

// Roster de uma aula. Quem usa monta o hook por aula (o diálogo é remontado a cada aula aberta).
export function useRoster(classId: string): UseRosterResult {
  const loadRoster = useCallback(() => listRoster(classId), [classId]);
  const { data, error, reload } = useAsync(loadRoster);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set());
  // Trava síncrona: dois cliques antes do render não mandam duas presenças.
  const inFlight = useRef(new Set<string>());

  const setAttendance = async (entry: RosterEntry, attended: boolean): Promise<void> => {
    if (inFlight.current.has(entry.id)) return;
    inFlight.current.add(entry.id);
    setPendingIds((previous) => new Set(previous).add(entry.id));
    try {
      await markAttendance(classId, entry.id, attended);
      toast.success(attended ? 'Presença registrada' : 'Falta registrada', entry.student.name);
      reload();
    } catch (cause: unknown) {
      toast.error(ATTENDANCE_ERROR_TITLE, toErrorMessage(cause, ATTENDANCE_FALLBACK_MESSAGE));
    } finally {
      inFlight.current.delete(entry.id);
      setPendingIds((previous) => {
        const next = new Set(previous);
        next.delete(entry.id);
        return next;
      });
    }
  };

  return { entries: data, error, reload, pendingIds, setAttendance };
}
