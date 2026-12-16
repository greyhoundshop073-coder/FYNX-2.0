import { Controller, Get, Header, Post, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { AccountDeletionService } from './account-deletion.service';

@Controller({ path: 'identity/account-deletion', version: '1' })
export class AccountDeletionController {
  constructor(private readonly deletion: AccountDeletionService) {}

  /** Creates (or returns) the authenticated user's pending deletion request. */
  @Header('Cache-Control', 'no-store')
  @Post()
  async requestDeletion(@Req() request: AuthenticatedRequest) {
    const deletion = await this.deletion.requestDeletion(request.identity!.id);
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
}
