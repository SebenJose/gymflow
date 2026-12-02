import { api } from '@/lib/api-client';
import type { OverviewRange } from '../lib/overview-metrics';
import { overviewClassListSchema, type OverviewClass } from '../schemas/overview-class-schema';

const CLASSES_PATH = '/classes';

export function listOverviewClasses(range: OverviewRange): Promise<OverviewClass[]> {
  return api.get(CLASSES_PATH, overviewClassListSchema, range);
}
