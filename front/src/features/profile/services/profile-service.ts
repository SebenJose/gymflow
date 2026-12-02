import { api } from '@/lib/api-client';
import { profileSchema, type Profile, type ProfileUpdate } from '../schemas/profile-schema';

const ME_PATH = '/users/me';

export function getMyProfile(): Promise<Profile> {
  return api.get(ME_PATH, profileSchema);
}

export function updateMyProfile(body: ProfileUpdate): Promise<Profile> {
  return api.patch(ME_PATH, profileSchema, body);
}
