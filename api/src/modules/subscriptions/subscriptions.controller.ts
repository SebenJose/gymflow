import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { AdminSubscriptionResponseDto } from './dto/admin-subscription-response.dto.js';
import { ChangePlanDto } from './dto/change-plan.dto.js';
import { PlanChangePreviewResponseDto } from './dto/plan-change-preview-response.dto.js';
import { CreateSubscriptionDto } from './dto/create-subscription.dto.js';
import { DEFAULT_PAGE_SIZE, PageSubscriptionsDto } from './dto/page-subscriptions.dto.js';
import { QuerySubscriptionsDto } from './dto/query-subscriptions.dto.js';
import { SubscriptionPageResponseDto } from './dto/subscription-page-response.dto.js';
import { SubscriptionResponseDto } from './dto/subscription-response.dto.js';
import { SubscriptionSummaryResponseDto } from './dto/subscription-summary-response.dto.js';
import { SummarySubscriptionsDto } from './dto/summary-subscriptions.dto.js';
import { UpdateSubscriptionStatusDto } from './dto/update-subscription-status.dto.js';
import type { Subscription } from './entities/subscription.entity.js';
import { SubscriptionChangesService } from './subscription-changes.service.js';
import { SubscriptionsService } from './subscriptions.service.js';

const toResponse = (subscription: Subscription): SubscriptionResponseDto =>
  new SubscriptionResponseDto(subscription);

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly changesService: SubscriptionChangesService,
  ) {}

  @Post()
  @Roles([UserRole.Student])
  async subscribe(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateSubscriptionDto,
  ): Promise<SubscriptionResponseDto> {
    return toResponse(await this.subscriptionsService.subscribe(user, dto));
  }

  // Declarada antes de `:id` para "me" não ser lido como identificador.
  @Get('me')
  @Roles([UserRole.Student])
  async findMine(@CurrentUser() user: AuthUser): Promise<SubscriptionResponseDto[]> {
    return (await this.subscriptionsService.findMine(user)).map(toResponse);
  }

  /** Lista completa filtrada (visão geral e exportação em CSV). */
  @Get()
  @Roles([UserRole.Admin])
  async findAll(@Query() query: QuerySubscriptionsDto): Promise<AdminSubscriptionResponseDto[]> {
    const items = await this.subscriptionsService.findAll(query);
    return items.map((item) => new AdminSubscriptionResponseDto(item));
  }

  // As duas rotas abaixo são declaradas antes de `:id` para não serem lidas como identificador.
  @Get('search')
  @Roles([UserRole.Admin])
  async findPage(@Query() query: PageSubscriptionsDto): Promise<SubscriptionPageResponseDto> {
    const { page = 1, pageSize = DEFAULT_PAGE_SIZE, ...filter } = query;
    const result = await this.subscriptionsService.findPage(filter, { page, pageSize });
    return new SubscriptionPageResponseDto(result, page, pageSize);
  }

  @Get('summary')
  @Roles([UserRole.Admin])
  async summarize(
    @Query() query: SummarySubscriptionsDto,
  ): Promise<SubscriptionSummaryResponseDto> {
    return new SubscriptionSummaryResponseDto(await this.subscriptionsService.summarize(query));
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: AuthUser,
    @IdParam() id: string,
  ): Promise<SubscriptionResponseDto> {
    return toResponse(await this.subscriptionsService.findOne(user, id));
  }

  @Patch(':id/status')
  @Roles([UserRole.Admin])
  async changeStatus(
    @IdParam() id: string,
    @Body() dto: UpdateSubscriptionStatusDto,
  ): Promise<SubscriptionResponseDto> {
    return toResponse(await this.subscriptionsService.changeStatus(id, dto.status));
  }

  /** Quanto a troca para `planId` cobraria hoje, sem gravar nada. */
  @Get(':id/plan-change-preview')
  @Roles([UserRole.Admin, UserRole.Student])
  async previewPlanChange(
    @CurrentUser() user: AuthUser,
    @IdParam() id: string,
    @Query() query: ChangePlanDto,
  ): Promise<PlanChangePreviewResponseDto> {
    const preview = await this.changesService.previewPlanChange(user, id, query.planId);
    return new PlanChangePreviewResponseDto(preview);
  }

  /** Troca de plano com diferença proporcional: responde a matrícula nova (201). */
  @Post(':id/plan-change')
  @Roles([UserRole.Admin, UserRole.Student])
  async changePlan(
    @CurrentUser() user: AuthUser,
    @IdParam() id: string,
    @Body() dto: ChangePlanDto,
  ): Promise<SubscriptionResponseDto> {
    return toResponse(await this.changesService.changePlan(user, id, dto.planId));
  }

  /** O aluno cancela o próprio plano; o acesso continua até a véspera do próximo vencimento. */
  @Post(':id/cancellation')
  @HttpCode(HttpStatus.OK)
  @Roles([UserRole.Student])
  async cancelAtPeriodEnd(
    @CurrentUser() student: AuthUser,
    @IdParam() id: string,
  ): Promise<SubscriptionResponseDto> {
    return toResponse(await this.changesService.cancelAtPeriodEnd(student, id));
  }
}
