'use client';

import { Users } from 'lucide-react';
import type { ReactElement } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { useRoster } from '../hooks/use-roster';
import type { GymClass } from '../schemas/class-schema';
import { RosterList } from './roster-list';

type RosterDialogProps = {
  gymClass: GymClass;
  onClose: () => void;
};

// Montado só enquanto a aula está aberta: o hook carrega o roster da aula desta montagem.
export function RosterDialog({ gymClass, onClose }: RosterDialogProps): ReactElement {
  const roster = useRoster(gymClass.id);

  return (
    <Dialog open onClose={onClose} title={`Inscritos: ${gymClass.name}`} icon={Users}>
      <RosterList roster={roster} />
    </Dialog>
  );
}
