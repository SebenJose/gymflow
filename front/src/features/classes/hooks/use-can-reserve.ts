import { useMySubscriptions } from '@/features/plans';

// Só bloqueia quando a matrícula está comprovadamente não ativa; enquanto carrega ou se falhar, a
// API decide. Quem cancelou o plano continua reservando até o último dia de acesso.
export function useCanReserve(): boolean {
  const subscriptions = useMySubscriptions();
  const hasKnownNoActiveSubscription =
    subscriptions.error === undefined &&
    subscriptions.data !== undefined &&
    subscriptions.endingSubscription === undefined &&
    !subscriptions.data.some((subscription) => subscription.status === 'active');
  return !hasKnownNoActiveSubscription;
}
