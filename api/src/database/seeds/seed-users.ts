import type { PasswordHasher } from '../../modules/auth/password-hasher.js';
import { User } from '../../modules/users/entities/user.entity.js';
import type { SeedScope } from './seed-context.js';
import { SEED_PASSWORD, SEED_USERS, type SeedUserKey } from './seed-data.js';

export async function seedUsers(
  { manager }: SeedScope,
  passwordHasher: PasswordHasher,
): Promise<Map<SeedUserKey, User>> {
  const passwordHash = await passwordHasher.hash(SEED_PASSWORD);
  const users = new Map<SeedUserKey, User>();
  for (const { key, name, email, role } of SEED_USERS) {
    users.set(key, await manager.save(manager.create(User, { name, email, role, passwordHash })));
  }
  return users;
}
