'use client';

import { Camera } from 'lucide-react';
import { useRef, type ChangeEvent, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { AVATAR_FILE_TYPES } from '../schemas/avatar-file-schema';

const ACCEPT = AVATAR_FILE_TYPES.join(',');

type AvatarPickerProps = {
  hasPhoto: boolean;
  isPending: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
};

// "Trocar foto" abre o seletor de arquivo do sistema; "Remover foto" só aparece com foto salva.
export function AvatarPicker({
  hasPhoto,
  isPending,
  onPick,
  onRemove,
}: AvatarPickerProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    // Limpa a escolha: escolher o mesmo arquivo de novo também dispara a troca.
    event.target.value = '';
    if (file !== undefined) onPick(file);
  };

  return (
    <div className="flex flex-col items-center gap-1 pt-1">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        onChange={handleChange}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
      />
      <Button variant="secondary" onClick={() => inputRef.current?.click()} isLoading={isPending}>
        {isPending ? null : <Camera aria-hidden="true" className="size-4" />}
        Trocar foto
      </Button>
      {hasPhoto ? (
        <Button
          variant="ghost"
          onClick={onRemove}
          aria-disabled={isPending}
          className="h-8 text-xs"
        >
          Remover foto
        </Button>
      ) : null}
    </div>
  );
}
