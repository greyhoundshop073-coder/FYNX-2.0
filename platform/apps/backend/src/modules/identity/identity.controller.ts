import { Body, Controller, Delete, Get, Header, Headers, Param, Patch, Post, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { PublicRoute } from '../../platform/http/public-route.decorator';
import { RequireRole } from '../../platform/http/roles.decorator';
import { IdentityService } from './identity.service';

@Controller({ path: 'identity', version: '1' })
export class IdentityController {
  constructor(private readonly identity: IdentityService) {}

  @PublicRoute()
  @Header('Cache-Control', 'no-store')
  @Post('register')
  register(@Body() body: Record<string, unknown>) {
    return this.identity.register(body?.email, body?.password, body?.deviceLabel);
  }

  @PublicRoute()
  @Header('Cache-Control', 'no-store')
  @Post('login')
  login(@Body() body: Record<string, unknown>) {
    return this.identity.login(body?.email, body?.password, body?.deviceLabel);
  }

  @Header('Cache-Control', 'no-store')
  @Get('me')
  me(@Req() request: AuthenticatedRequest) {
    return { user: request.identity };
  }

  @Header('Cache-Control', 'no-store')
  @Post('logout')
  async logout(@Req() request: AuthenticatedRequest) {
    if (!request.identity || !request.identitySessionId) {
      return { revoked: false };
    }
    await this.identity.revokeSession(request.identity.id, request.identitySessionId);
    return { revoked: true };
  }

  // --- Session and device management -------------------------------------

  @Header('Cache-Control', 'no-store')
  @Get('sessions')
  async sessions(@Req() request: AuthenticatedRequest) {
    const sessions = await this.identity.listSessions(request.identity!.id, request.identitySessionId!);
    return { sessions };
  }

  @Header('Cache-Control', 'no-store')
  @Delete('sessions/:sessionId')
  async revokeSession(@Req() request: AuthenticatedRequest, @Param('sessionId') sessionId: string) {
    return this.identity.revokeSessionById(request.identity!.id, sessionId, request.identitySessionId!);
  }

  @Header('Cache-Control', 'no-store')
  @Post('sessions/revoke-all')
  async revokeAllSessions(@Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    const keepCurrent = body?.keepCurrent === true;
    const revokedCount = await this.identity.revokeAllSessions(
      request.identity!.id,
      keepCurrent ? request.identitySessionId! : undefined,
    );
    return { revokedCount, keptCurrent: keepCurrent };
  }

  @Header('Cache-Control', 'no-store')
  @Post('sessions/rotate')
  rotate(@Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    return this.identity.rotateSession(request.identity!.id, request.identitySessionId!, body?.deviceLabel);
  }

  // --- Email verification and recovery -----------------------------------

  @Header('Cache-Control', 'no-store')
  @Post('email-verification/request')
  requestEmailVerification(@Req() request: AuthenticatedRequest) {
    return this.identity.requestEmailVerification(request.identity!.id);
  }

  @Header('Cache-Control', 'no-store')
  @Post('email-verification/confirm')
  confirmEmailVerification(@Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    return this.identity.confirmEmailVerification(request.identity!.id, body?.token);
  }

  @PublicRoute()
  @Header('Cache-Control', 'no-store')
  @Post('recovery/request')
  requestPasswordRecovery(@Body() body: Record<string, unknown>) {
    return this.identity.requestPasswordRecovery(body?.email);
  }

  @PublicRoute()
  @Header('Cache-Control', 'no-store')
  @Post('recovery/confirm')
  confirmPasswordRecovery(@Body() body: Record<string, unknown>) {
    return this.identity.confirmPasswordRecovery(body?.email, body?.token, body?.newPassword);
  }

  // --- MFA and step-up ---------------------------------------------------

  @Header('Cache-Control', 'no-store')
  @Get('mfa/factors')
  async listMfaFactors(@Req() request: AuthenticatedRequest) {
    const factors = await this.identity.listMfaFactors(request.identity!.id);
    return { factors };
  }

  @Header('Cache-Control', 'no-store')
  @Post('mfa/totp/enroll')
  enrollTotp(@Req() request: AuthenticatedRequest) {
    return this.identity.enrollTotp(request.identity!.id);
  }

  @Header('Cache-Control', 'no-store')
  @Post('mfa/totp/activate')
  activateTotp(@Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    return this.identity.activateTotp(request.identity!.id, body?.factorId, body?.code);
  }

  @Header('Cache-Control', 'no-store')
  @Post('mfa/factors/:factorId/revoke')
  revokeMfaFactor(@Req() request: AuthenticatedRequest, @Param('factorId') factorId: string) {
    return this.identity.revokeMfaFactor(request.identity!.id, factorId);
  }

  @Header('Cache-Control', 'no-store')
  @Post('mfa/passkey/enroll')
  enrollPasskey() {
    return this.identity.enrollPasskey();
  }

  @Header('Cache-Control', 'no-store')
  @Post('step-up')
  issueStepUp(@Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    return this.identity.issueStepUp(
      request.identity!.id,
      request.identitySessionId!,
      body?.purpose,
      body?.password,
      body?.code,
    );
  }

  @RequireRole('admin')
  @Header('Cache-Control', 'no-store')
  @Patch('users/:userId/role')
  changeRole(
    @Req() request: AuthenticatedRequest,
    @Param('userId') userId: string,
    @Body() body: Record<string, unknown>,
    @Headers('x-step-up-token') stepUpToken: string | undefined,
  ) {
    return this.identity.changeRole(
      { id: request.identity!.id, role: request.identity!.role },
      request.identitySessionId!,
      userId,
      body?.role,
      stepUpToken,
    );
  }
}
