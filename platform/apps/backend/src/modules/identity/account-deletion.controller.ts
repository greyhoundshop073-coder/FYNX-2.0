import { Body, Controller, Get, Header, Headers, Post, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { RequireRole } from '../../platform/http/roles.decorator';
import { AccountDeletionService } from './account-deletion.service';

@Controller({ path: 'identity/account-deletion', version: '1' })
export class AccountDeletionController {
  constructor(private readonly deletion: AccountDeletionService) {}

  /**
   * Creates (or returns) the authenticated user's pending deletion request.
   * Requires an explicit confirmation phrase and current-password re-auth.
   */
  @Header('Cache-Control', 'no-store')
  @Post()
  async requestDeletion(
    @Req() request: AuthenticatedRequest,
    @Body() body: Record<string, unknown>,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
  ) {
    const deletion = await this.deletion.requestDeletion(
      request.identity!.id,
      request.identitySessionId!,
      { password: body?.password, confirmation: body?.confirmation },
      idempotencyKey ? { idempotencyKey } : {},
    );
    return { deletion };
  }

  @Header('Cache-Control', 'no-store')
  @Get()
  async status(@Req() request: AuthenticatedRequest) {
    return this.deletion.getDeletionStatus(request.identity!.id);
  }

  @Header('Cache-Control', 'no-store')
  @Post('cancel')
  async cancel(@Req() request: AuthenticatedRequest) {
    const deletion = await this.deletion.cancelDeletion(request.identity!.id);
    return { deletion };
  }

  /** Administrative trigger for due deletions; the worker also runs this periodically. */
  @RequireRole('admin')
  @Header('Cache-Control', 'no-store')
  @Post('due/execute')
  async executeDue() {
    return this.deletion.executeDueDeletions();
  }
}
