import type { ReactElement } from 'react';
import { Select } from '@/components/ui/select';
import type { RoleFilter, StatusFilter, UsersFilter } from '../hooks/use-users-admin';

type FilterOption<T extends string> = {
  value: T;
  label: string;
};

const ROLE_OPTIONS: readonly FilterOption<RoleFilter>[] = [
  { value: 'all', label: 'Todos' },
  { value: 'student', label: 'Alunos' },
  { value: 'instructor', label: 'Instrutores' },
  { value: 'admin', label: 'Administradores' },
];

const STATUS_OPTIONS: readonly FilterOption<StatusFilter>[] = [
  { value: 'all', label: 'Todas' },
  { value: 'active', label: 'Ativos' },
  { value: 'inactive', label: 'Inativos' },
];

// Devolve a opção do valor lido do select; valor desconhecido vira undefined e é ignorado.
function findOptionValue<T extends string>(
  options: readonly FilterOption<T>[],
  raw: string,
): T | undefined {
  return options.find((option) => option.value === raw)?.value;
}

type UsersFiltersProps = {
  filter: UsersFilter;
  onChange: (next: UsersFilter) => void;
};

export function UsersFilters({ filter, onChange }: UsersFiltersProps): ReactElement {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="sm:w-56">
        <Select
          aria-label="Filtrar por papel"
          value={filter.role}
          onChange={(event) => {
            const role = findOptionValue(ROLE_OPTIONS, event.target.value);
            if (role !== undefined) onChange({ ...filter, role });
          }}
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>
      <div className="sm:w-56">
        <Select
          aria-label="Filtrar por situação"
          value={filter.status}
          onChange={(event) => {
            const status = findOptionValue(STATUS_OPTIONS, event.target.value);
            if (status !== undefined) onChange({ ...filter, status });
          }}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
