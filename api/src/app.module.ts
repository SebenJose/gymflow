import { MiddlewareConsumer, Module, NestModule, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ROOT_ENV_FILE } from './common/config/root-env-file.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { ResponseEnvelopeInterceptor } from './common/interceptors/response-envelope.interceptor.js';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware.js';
import { MIGRATIONS_GLOB } from './database/database-paths.js';
import { AssessmentsModule } from './modules/assessments/assessments.module.js';
import { AttendanceModule } from './modules/attendance/attendance.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { ClassesModule } from './modules/classes/classes.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { PlansModule } from './modules/plans/plans.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { SearchModule } from './modules/search/search.module.js';
import { StudentsModule } from './modules/students/students.module.js';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module.js';
import { UnitsModule } from './modules/units/units.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { WorkoutsModule } from './modules/workouts/workouts.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ROOT_ENV_FILE }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        // Produção aplica as migrations ao subir; dev e e2e sincronizam o schema pelas entidades
        // e nem carregam as migrations (no Vitest elas seriam importadas como `.ts` pelo Node).
        const isProduction = config.get('NODE_ENV') === 'production';
        return {
          type: 'postgres',
          url: config.getOrThrow<string>('DATABASE_URL'),
          autoLoadEntities: true,
          synchronize: !isProduction,
          migrations: isProduction ? [MIGRATIONS_GLOB] : [],
          migrationsRun: isProduction,
        };
      },
    }),
    UsersModule,
    AuthModule,
    PlansModule,
    ReportsModule,
    NotificationsModule,
    SubscriptionsModule,
    WorkoutsModule,
    ClassesModule,
    AssessmentsModule,
    AttendanceModule,
    StudentsModule,
    UnitsModule,
    SearchModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Registrados via DI (e não em main.ts) para valerem também nos testes e2e.
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseEnvelopeInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggerMiddleware).forRoutes('{*path}');
  }
}
