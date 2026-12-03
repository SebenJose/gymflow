import type { ReactElement } from 'react';

type ProgressTrackProps = {
  widthClass: string;
};

// Barra das ilustrações da landing: o preenchimento é uma classe de largura fixa (sem style).
export function ProgressTrack({ widthClass }: ProgressTrackProps): ReactElement {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-background">
      <div className={`h-full rounded-sm bg-primary ${widthClass}`} />
    </div>
  );
}
