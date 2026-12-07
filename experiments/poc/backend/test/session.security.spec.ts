import { InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { SessionService } from '../src/session.service';
describe('synthetic session authorization gates', () => {
  let service: SessionService;
  beforeEach(() => { process.env.POC_MODE = 'true'; service = new SessionService(); });
  it('allows owner access', async () => {
    await expect(service.getPrivateResource('user-a', 'demo-token-user-a')).resolves.toMatchObject({ ownerId: 'user-a' });
  });
  it('denies cross-user IDOR/BOLA', async () => {
    await expect(service.getPrivateResource('user-b', 'demo-token-user-a')).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it('revokes only the currently presented synthetic session', async () => {
    await expect(service.revokeCurrentSession('demo-token-user-a')).resolves.toEqual({ revoked: true });
    await expect(service.authenticate('demo-token-user-a')).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(service.authenticate('demo-token-user-b')).resolves.toMatchObject({ subjectId: 'user-b' });
  });
  it('denies missing, expired and revoked sessions', async () => {
    await expect(service.authenticate(undefined)).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(service.authenticate('demo-token-expired')).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(service.authenticate('demo-token-revoked')).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('allows only one concurrent revocation of the same in-memory session', async () => {
    const attempts = await Promise.allSettled([
      service.revokeCurrentSession('demo-token-user-a'),
      service.revokeCurrentSession('demo-token-user-a'),
    ]);
    expect(attempts.filter((attempt) => attempt.status === 'fulfilled')).toHaveLength(1);
    const rejected = attempts.filter((attempt) => attempt.status === 'rejected');
    expect(rejected).toHaveLength(1);
    if (rejected[0]?.status === 'rejected') {
      expect(rejected[0].reason).toBeInstanceOf(UnauthorizedException);
    } else {
      throw new Error('Expected one concurrent revocation to be rejected');
    }
    await expect(service.authenticate('demo-token-user-a')).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(service.authenticate('demo-token-user-b')).resolves.toMatchObject({ subjectId: 'user-b' });
  });

  it('does not share mutable demo-session state between service instances', async () => {
    await service.revokeCurrentSession('demo-token-user-a');
    const independentService = new SessionService();
    await expect(independentService.authenticate('demo-token-user-a')).resolves.toMatchObject({
      subjectId: 'user-a',
      revoked: false,
    });
  });


  it('refuses to start or authenticate synthetic sessions outside explicit POC mode', async () => {
    const originalMode = process.env.POC_MODE;
    process.env.POC_MODE = 'false';
    try {
      const disabledService = new SessionService();
      await expect(disabledService.onModuleInit()).rejects.toBeInstanceOf(InternalServerErrorException);
      await expect(disabledService.authenticate('demo-token-user-a')).rejects.toBeInstanceOf(InternalServerErrorException);
    } finally {
      if (originalMode === undefined) delete process.env.POC_MODE;
      else process.env.POC_MODE = originalMode;
    }
  });

});
