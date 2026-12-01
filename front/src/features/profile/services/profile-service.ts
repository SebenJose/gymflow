import { api } from '@/lib/api-client';
import { profileSchema, type Profile } from '../schemas/profile-schema';

const ME_PATH = '/users/me';

export function getMyProfile(): Promise<Profile> {
  return api.get(ME_PATH, profileSchema);
}
