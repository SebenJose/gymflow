'use client';

import { useSyncExternalStore } from 'react';
import { getAcademyToday } from '../utils/academy-date';

function subscribeToNothing(): () => void {
  return () => undefined;
}

// No servidor e na hidratação o dia é null: o HTML e o cliente não podem divergir por fuso.
export function useAcademyToday(): string | null {
  return useSyncExternalStore<string | null>(subscribeToNothing, getAcademyToday, () => null);
}
