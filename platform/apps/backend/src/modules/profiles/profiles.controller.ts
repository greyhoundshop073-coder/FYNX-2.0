import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { ProfilesService } from './profiles.service';

@Controller({ path: 'profiles', version: '1' })
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get('me')
  getMyProfile(@Req() req: AuthenticatedRequest) {
    return this.profiles.getMyProfile(req.identity!.id);
  }

  @Patch('me')
  updateMyProfile(@Req() req: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    return this.profiles.updateMyProfile(req.identity!.id, body);
  }

  @Get('requests')
  listFollowRequests(@Req() req: AuthenticatedRequest, @Query() query: Record<string, unknown>) {
    return this.profiles.listFollowRequests(req.identity!.id, query);
  }

  @Post('requests/:username/accept')
  async acceptFollowRequest(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    await this.profiles.acceptFollowRequest(req.identity!.id, username);
    return { accepted: true };
  }

  @Delete('requests/:username')
  async declineFollowRequest(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    await this.profiles.declineFollowRequest(req.identity!.id, username);
    return { declined: true };
  }

  @Delete('me/followers/:username')
  async removeFollower(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    await this.profiles.removeFollower(req.identity!.id, username);
    return { removed: true };
  }

  @Get('discover/:username')
  discoverProfile(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    return this.profiles.discoverProfile(req.identity!.id, username);
  }

  @Get(':username')
  getProfile(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    return this.profiles.getPublicProfile(req.identity!.id, username);
  }

  @Get(':username/followers')
  listFollowers(
    @Req() req: AuthenticatedRequest,
    @Param('username') username: string,
    @Query() query: Record<string, unknown>,
  ) {
    return this.profiles.listFollowers(req.identity!.id, username, query);
  }

  @Get(':username/following')
  listFollowing(
    @Req() req: AuthenticatedRequest,
    @Param('username') username: string,
    @Query() query: Record<string, unknown>,
  ) {
    return this.profiles.listFollowing(req.identity!.id, username, query);
  }

  @Post(':username/follow')
  follow(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    return this.profiles.follow(req.identity!.id, username);
  }

  @Delete(':username/follow')
  unfollow(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    return this.profiles.unfollow(req.identity!.id, username);
  }

  @Post(':username/block')
  async block(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    await this.profiles.block(req.identity!.id, username);
    return { blocked: true };
  }

  @Delete(':username/block')
  async unblock(@Req() req: AuthenticatedRequest, @Param('username') username: string) {
    await this.profiles.unblock(req.identity!.id, username);
    return { unblocked: true };
  }
}
