import { UnauthorizedException } from '@nestjs/common';
import { SessionService } from '../src/session.service';
describe('synthetic session authorization gates', () => {
  let service: SessionService;
  beforeEach(() => { service = new SessionService(); });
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
});
