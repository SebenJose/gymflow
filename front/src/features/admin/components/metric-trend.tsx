import { TrendingDown, TrendingUp } from 'lucide-react';
import type { ReactElement } from 'react';
import type { Trend, TrendTone } from '../utils/overview-view';

const TONE_CLASSES: Record<TrendTone, string> = {
  up: 'text-success',
  down: 'text-danger',
  neutral: 'text-muted',
};

type MetricTrendProps = {
  trend: Trend;
};

export function MetricTrend({ trend }: MetricTrendProps): ReactElement {
  const Icon = trend.tone === 'up' ? TrendingUp : trend.tone === 'down' ? TrendingDown : null;
  return (
    <span className={`flex items-center gap-1.5 text-sm ${TONE_CLASSES[trend.tone]}`}>
      {Icon === null ? null : <Icon aria-hidden="true" className="size-4 shrink-0" />}
      {trend.text}
    </span>
  );
}
