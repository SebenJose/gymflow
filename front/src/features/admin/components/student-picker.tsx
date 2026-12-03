import { Search } from 'lucide-react';
import type { ReactElement } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import type { UseStudentSearchResult } from '../hooks/use-student-search';
import type { StudentChoice } from '../utils/pending-invoices';

type StudentPickerProps = {
  search: UseStudentSearchResult;
  onChoose: (student: StudentChoice) => void;
};

function statusMessage({ text, results, hasFailed }: UseStudentSearchResult): string | undefined {
  if (hasFailed) return 'Não foi possível buscar. Tente de novo.';
  if (text.trim() === '') return 'Digite o nome ou o CPF do aluno.';
  if (results === undefined) return 'Buscando…';
  if (results.length === 0) return 'Nenhum aluno com matrícula encontrado.';
  return undefined;
}

export function StudentPicker({ search, onChoose }: StudentPickerProps): ReactElement {
  const message = statusMessage(search);

  return (
    <div className="flex flex-col gap-3">
      <Input
        type="search"
        icon={Search}
        aria-label="Buscar aluno por nome ou CPF"
        placeholder="Buscar por nome ou CPF"
        value={search.text}
        onChange={(event) => search.change(event.target.value)}
      />
      {message === undefined ? null : (
        <p aria-live="polite" className="text-sm text-muted">
          {message}
        </p>
      )}
      {search.results === undefined || search.results.length === 0 ? null : (
        <ul aria-label="Alunos encontrados" className="flex flex-col gap-1">
          {search.results.map((student) => (
            <li key={student.id}>
              <button
                type="button"
                onClick={() => onChoose(student)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors hover:bg-surface-2"
              >
                <Avatar name={student.name} size="sm" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm font-semibold break-words text-foreground">
                    {student.name}
                  </span>
                  <span className="text-xs break-all text-muted">{student.email}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
