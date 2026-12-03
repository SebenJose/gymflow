import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { PlansModule } from '../plans/plans.module.js';
import { UnitsModule } from '../units/units.module.js';
import { UsersModule } from '../users/users.module.js';
import { Invoice } from './entities/invoice.entity.js';
import { Subscription } from './entities/subscription.entity.js';
import { InvoicesController } from './invoices.controller.js';
import { SubscriptionChangesRepository } from './subscription-changes.repository.js';
import { SubscriptionChangesService } from './subscription-changes.service.js';
import { SubscriptionNotifier } from './subscription-notifier.js';
import { SubscriptionsController } from './subscriptions.controller.js';
import { SubscriptionsRepository } from './subscriptions.repository.js';
import { SubscriptionsService } from './subscriptions.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription, Invoice]),
    PlansModule,
    UnitsModule,
    UsersModule,
    ClockModule,
    NotificationsModule,
  ],
  controllers: [SubscriptionsController, InvoicesController],
  providers: [
    SubscriptionsService,
    SubscriptionChangesService,
    SubscriptionsRepository,
    SubscriptionChangesRepository,
    SubscriptionNotifier,
  ],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}
