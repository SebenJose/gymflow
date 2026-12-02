import type { ReactElement } from 'react';
import type { RosterEntry } from '../schemas/class-schema';
import { AttendanceButton } from './attendance-button';

const PRESENT_PRESSED_CLASSES = 'bg-success/10 text-success';
const ABSENT_PRESSED_CLASSES = 'bg-danger/10 text-danger';

type RosterRowProps = {
  entry: RosterEntry;
  isPending: boolean;
  onSetAttendance: (attended: boolean) => void;
};

// Alternância Presente/Faltou: nenhum dos dois marcado quando a presença ainda não foi registrada.
export function RosterRow({ entry, isPending, onSetAttendance }: RosterRowProps): ReactElement {
  return (
    <li className="flex items-center justify-between gap-3 rounded-[12px] border border-border bg-surface-2 px-4 py-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold text-foreground">{entry.student.name}</span>
        <span className="truncate text-[13px] text-muted">{entry.student.email}</span>
      </div>
      <div
        role="group"
        aria-label={`Presença de ${entry.student.name}`}
        className="flex shrink-0 gap-1"
      >
        <AttendanceButton
          label="Presente"
          isPressed={entry.attended === true}
          pressedClasses={PRESENT_PRESSED_CLASSES}
          isDisabled={isPending}
          onClick={() => onSetAttendance(true)}
        />
        <AttendanceButton
          label="Faltou"
          isPressed={entry.attended === false}
          pressedClasses={ABSENT_PRESSED_CLASSES}
          isDisabled={isPending}
          onClick={() => onSetAttendance(false)}
        />
      </div>
    </li>
  );
}
