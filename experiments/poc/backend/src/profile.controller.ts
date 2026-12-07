import { Body, Controller, Get, Headers, Patch } from '@nestjs/common';
import { ProfileService } from './profile.service';

function bearerToken(authorization?: string): string | undefined {
  return authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;
}

@Controller('poc/profile')
export class ProfileController {
  constructor(private readonly profiles: ProfileService) {}

  @Get('me')
  getOwnProfile(@Headers('authorization') authorization?: string) {
    return this.profiles.getOwnProfile(bearerToken(authorization));
  }

  @Patch('me')
  updateOwnProfile(
    @Headers('authorization') authorization: string | undefined,
    @Body() body: unknown,
  ) {
    return this.profiles.updateOwnProfile(bearerToken(authorization), body);
  }
}
