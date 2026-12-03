'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import type { ReactElement } from 'react';

const SIGN_UP_PATH = '/cadastro';
const SIGN_UP_PHOTO = '/images/auth-cadastro.jpg';
// Entrar e recuperar senha usam a mesma foto, como o login do protótipo.
const SIGN_IN_PHOTO = '/images/auth-login.jpg';

// Foto de fundo das telas de autenticação, escurecida à esquerda para o cartão ficar legível.
export function AuthBackdrop(): ReactElement {
  const pathname = usePathname();
  const photo = pathname === SIGN_UP_PATH ? SIGN_UP_PHOTO : SIGN_IN_PHOTO;

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <Image src={photo} alt="" fill preload sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-r from-background/97 via-background/85 via-45% to-background/40" />
    </div>
  );
}
