import { Check } from 'lucide-react';
import Image from 'next/image';
import type { ReactElement } from 'react';
import { MOCK_NEXT_CLASS, MOCK_WORKOUT_DONE } from '../constants/landing-mocks';
import { ProgressTrack } from './progress-track';

const HERO_PHOTO_SRC = '/images/landing-hero.jpg';
const HERO_PHOTO_SIZES =
  '(min-width: 1536px) 760px, (min-width: 1280px) 680px, (min-width: 1024px) 560px, 100vw';

// Foto de Galina Bogdanova (Unsplash), guardada em public/ para não depender do site externo.
// Os cartões sobre a foto ilustram o app: o conjunto é decorativo para leitores de tela.
export function HeroPreview(): ReactElement {
  return (
    <div
      aria-hidden
      className="relative aspect-[14/15] w-full overflow-hidden rounded-[20px] border border-border bg-surface lg:h-[600px] lg:w-[560px] xl:h-[720px] xl:w-[680px] 2xl:h-[800px] 2xl:w-[760px]"
    >
      <Image
        src={HERO_PHOTO_SRC}
        alt=""
        fill
        preload
        sizes={HERO_PHOTO_SIZES}
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-background/0 from-45% to-background/95" />
      <div className="absolute top-10 right-5 flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-2.5">
        <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-4" />
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-foreground">{MOCK_WORKOUT_DONE.title}</span>
          <span className="text-xs text-muted">{MOCK_WORKOUT_DONE.subtitle}</span>
        </span>
      </div>
      <div className="absolute bottom-6 left-6 flex w-[300px] max-w-[calc(100%-48px)] flex-col gap-3.5 rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-muted">Próxima aula</span>
          <span className="rounded-lg bg-primary/15 px-2 py-1 text-xs font-semibold text-primary">
            Agendada
          </span>
        </div>
        <span className="text-xl font-semibold text-foreground">{MOCK_NEXT_CLASS.title}</span>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-[13px]">
            <span className="text-muted">Vagas ocupadas</span>
            <span className="font-semibold text-foreground">{MOCK_NEXT_CLASS.occupancyLabel}</span>
          </div>
          <ProgressTrack widthClass={MOCK_NEXT_CLASS.occupancyWidthClass} />
        </div>
      </div>
    </div>
  );
}
