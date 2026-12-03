import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import { getPasswordStrength, type PasswordStrength } from '../schemas/password-strength';

type PasswordStrengthMeterProps = {
  password: string;
};

type StrengthDisplay = { filled: number; barClass: string; label: string };

const SEGMENTS = 3;

const DISPLAY: Record<Exclude<PasswordStrength, 'empty'>, StrengthDisplay> = {
  weak: { filled: 1, barClass: 'bg-danger', label: 'Senha fraca' },
  fair: { filled: 2, barClass: 'bg-primary', label: 'Senha razoável' },
  strong: { filled: 3, barClass: 'bg-success', label: 'Senha forte' },
};

const HINT = 'use 8+ caracteres com números';

// Barras e texto abaixo do campo de senha nova, como no cadastro do protótipo.
export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps): ReactElement {
  const strength = getPasswordStrength(password);
  const display = strength === 'empty' ? undefined : DISPLAY[strength];

  return (
    <div className="-mt-2 flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: SEGMENTS }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-1 rounded-full',
              display !== undefined && index < display.filled ? display.barClass : 'bg-surface-2',
            )}
          />
        ))}
      </div>
      <p aria-live="polite" className="text-[13px] text-muted">
        {display === undefined ? `Dica: ${HINT}` : `${display.label} · ${HINT}`}
      </p>
    </div>
  );
}
