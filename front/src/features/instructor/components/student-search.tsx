import { Search } from 'lucide-react';
import type { ReactElement } from 'react';
import { Input } from '@/components/ui/input';

type StudentSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

export function StudentSearch({ value, onChange }: StudentSearchProps): ReactElement {
  return (
    <div className="w-full sm:max-w-[360px]">
      <label htmlFor="student-search" className="sr-only">
        Buscar aluno por nome ou e-mail
      </label>
      <Input
        id="student-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar aluno por nome ou e-mail"
        autoComplete="off"
        icon={Search}
      />
    </div>
  );
}
