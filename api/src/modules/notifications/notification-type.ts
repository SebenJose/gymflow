/** O que gerou a notificação; o texto já vem pronto em `title` e `body`. */
export enum NotificationType {
  // Para o admin.
  SubscriptionCreated = 'subscription_created',
  PlanChangedByStudent = 'plan_changed_by_student',
  PlanCancelledByStudent = 'plan_cancelled_by_student',
  // Para o aluno.
  PlanChangedByAdmin = 'plan_changed_by_admin',
  StatusChanged = 'status_changed',
  PaymentRegistered = 'payment_registered',
  InvoiceDueSoon = 'invoice_due_soon',
  InvoiceLate = 'invoice_late',
}
