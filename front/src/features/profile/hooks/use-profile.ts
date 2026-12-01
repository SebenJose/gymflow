'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Profile } from '../schemas/profile-schema';
import { getMyProfile } from '../services/profile-service';

export function useProfile(): UseAsyncResult<Profile> {
  return useAsync(getMyProfile);
}
