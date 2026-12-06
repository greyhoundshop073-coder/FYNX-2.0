import { UnauthorizedException } from '@nestjs/common';
import { SessionService } from '../src/session.service';
describe('synthetic session authorization gates',()=>{let service:SessionService;beforeEach(()=>{service=new SessionService();});
 it('allows owner access',()=>{expect(service.getPrivateResource('user-a','demo-token-user-a').ownerId).toBe('user-a');});
 it('denies cross-user IDOR/BOLA',()=>{expect(()=>service.getPrivateResource('user-b','demo-token-user-a')).toThrow(UnauthorizedException);});
 it('denies missing, expired and revoked sessions',()=>{expect(()=>service.authenticate(undefined)).toThrow(UnauthorizedException);expect(()=>service.authenticate('demo-token-expired')).toThrow(UnauthorizedException);expect(()=>service.authenticate('demo-token-revoked')).toThrow(UnauthorizedException);});
});
