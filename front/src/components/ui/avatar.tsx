'use client';

import Image from 'next/image';
import { useState, type ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

type AvatarProps = {
  name: string;
  size: AvatarSize;
  // Endereço completo da foto; sem ele (ou se a imagem falhar), ficam as iniciais.
  imageUrl?: string | null | undefined;
  bordered?: boolean | undefined;
  className?: string | undefined;
};

// O texto acompanha o tamanho: iniciais maiores em avatares maiores.
const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'size-9 text-xs',
  md: 'size-10 text-xs',
  lg: 'size-16 text-xl',
  xl: 'size-12 text-sm',
};

// Decorativo: o nome costuma aparecer em texto ao lado, então fica oculto para leitores de tela.
export function Avatar({
  name,
  size,
  imageUrl,
  bordered = false,
  className,
}: AvatarProps): ReactElement {
  // Guarda a URL que falhou: uma foto nova (outra versão na URL) tenta de novo.
  const [failedUrl, setFailedUrl] = useState<string | undefined>(undefined);
  const showImage = imageUrl !== undefined && imageUrl !== null && imageUrl !== failedUrl;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2 font-semibold text-foreground',
        SIZE_CLASSES[size],
        bordered && 'border border-border-strong',
        className,
      )}
    >
      {initials(name)}
      {showImage ? (
        // A foto exige o cookie de sessão: sem otimização, o navegador busca direto na API.
        <Image
          src={imageUrl}
          alt=""
          fill
          unoptimized
          className="object-cover"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : null}
    </span>
  );
}
