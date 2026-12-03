import type { DataSource } from 'typeorm';
import type { Clock } from '../../common/clock/clock.js';
import type { PasswordHasher } from '../../modules/auth/password-hasher.js';
import { User } from '../../modules/users/entities/user.entity.js';
import { seedAssessments } from './seed-assessments.js';
import { seedClasses } from './seed-classes.js';
import type { SeedContext, SeedScope } from './seed-context.js';
import { seedPlans } from './seed-plans.js';
import { seedSubscriptions } from './seed-subscriptions.js';
import { seedUnits } from './seed-units.js';
import { seedUsers } from './seed-users.js';
import { seedWorkouts } from './seed-workouts.js';

export type SeedResult = 'seeded' | 'skipped';

/**
 * Popula o banco com dados de exemplo, relativos à data de hoje.
 * Só roda com o banco vazio (sem usuários), para nunca misturar com dados reais;
 * tudo acontece em uma transação. Cada domínio cria os seus dados no próprio `seed-*.ts`.
 */
export class DatabaseSeeder {
  constructor(
    private readonly dataSource: DataSource,
    private readonly passwordHasher: PasswordHasher,
    private readonly clock: Clock,
  ) {}

  async run(): Promise<SeedResult> {
    if ((await this.dataSource.getRepository(User).count()) > 0) {
      return 'skipped';
    }
    await this.dataSource.transaction(async (manager) => {
      const scope: SeedScope = { manager, today: this.clock.today() };
      const users = await seedUsers(scope, this.passwordHasher);
      const context: SeedContext = {
        ...scope,
        users,
        plans: await seedPlans(scope),
        units: await seedUnits({ ...scope, users }),
      };
      await seedSubscriptions(context);
      await seedWorkouts(context);
      await seedClasses(context);
      await seedAssessments(context);
    });
    return 'seeded';
  }
}
