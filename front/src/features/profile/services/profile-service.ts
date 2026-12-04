import { api } from '@/lib/api-client';
import { profileSchema, type Profile, type ProfileUpdate } from '../schemas/profile-schema';

const ME_PATH = '/users/me';
const MY_AVATAR_PATH = `${ME_PATH}/avatar`;
// Nome do campo do arquivo que a API espera no multipart.
const AVATAR_FIELD = 'file';

export function getMyProfile(): Promise<Profile> {
  return api.get(ME_PATH, profileSchema);
}

export function updateMyProfile(body: ProfileUpdate): Promise<Profile> {
  return api.patch(ME_PATH, profileSchema, body);
}

export function uploadMyAvatar(file: File): Promise<Profile> {
  const form = new FormData();
  form.append(AVATAR_FIELD, file);
  return api.put(MY_AVATAR_PATH, profileSchema, form);
}

export function removeMyAvatar(): Promise<void> {
  return api.delete(MY_AVATAR_PATH);
}
