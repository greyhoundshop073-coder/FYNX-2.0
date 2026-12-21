import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { DomainError } from '../../platform/errors/domain-error';
import { ContentService } from './content.service';

function identityOf(req: AuthenticatedRequest) {
  if (!req.identity) throw new DomainError('UNAUTHENTICATED', 'Authentication is required.');
  return req.identity;
}

@Controller({ path: 'content', version: '1' })
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('policy')
  getUgcPolicy(@Req() req: AuthenticatedRequest) {
    return this.content.getUgcPolicy(identityOf(req).id);
  }

  @Post('policy/accept')
  acceptUgcPolicy(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.content.acceptUgcPolicy(identityOf(req).id, body);
  }

  // Posts and feed
  @Post('posts')
  createPost(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.content.createPost(identityOf(req).id, body);
  }

  @Get('feed')
  feed(
    @Req() req: AuthenticatedRequest,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
    @Query('hashtag') hashtag?: string,
    @Query('authorId') authorId?: string,
    @Query('groupId') groupId?: string,
    @Query('following') following?: string,
  ) {
    return this.content.feed(identityOf(req).id, { limit, cursor, hashtag, authorId, groupId, following });
  }

  @Get('posts/:id')
  getPost(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.getPost(identityOf(req).id, id);
  }

  @Patch('posts/:id')
  updatePost(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.updatePost(identityOf(req).id, id, body);
  }

  @Delete('posts/:id')
  deletePost(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.deletePost(identityOf(req).id, id);
  }

  @Get('posts/:id/comments')
  listComments(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Query('limit') limit?: string) {
    return this.content.listComments(identityOf(req).id, id, limit);
  }

  @Post('posts/:id/comments')
  addComment(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.addComment(identityOf(req).id, id, body);
  }

  @Delete('comments/:id')
  deleteComment(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.deleteComment(identityOf(req).id, id);
  }

  @Put('posts/:id/reaction')
  reactToPost(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.reactToPost(identityOf(req).id, id, body);
  }

  @Delete('posts/:id/reaction')
  removePostReaction(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.removePostReaction(identityOf(req).id, id);
  }

  @Put('posts/:id/save')
  savePost(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.savePost(identityOf(req).id, id);
  }

  @Delete('posts/:id/save')
  unsavePost(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.unsavePost(identityOf(req).id, id);
  }

  @Post('posts/:id/share')
  sharePost(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.sharePost(identityOf(req).id, id);
  }

  @Get('saved')
  listSavedPosts(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.content.listSavedPosts(identityOf(req).id, limit);
  }

  @Get('hashtags/trending')
  trendingHashtags(@Query('limit') limit?: string) {
    return this.content.trendingHashtags(limit);
  }

  // Stories
  @Post('stories')
  createStory(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.content.createStory(identityOf(req).id, body);
  }

  @Get('stories')
  listActiveStories(
    @Req() req: AuthenticatedRequest,
    @Query('limit') limit?: string,
    @Query('authorId') authorId?: string,
  ) {
    return this.content.listActiveStories(identityOf(req).id, { limit, authorId });
  }

  @Get('stories/:id')
  getStory(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.getStory(identityOf(req).id, id);
  }

  @Post('stories/:id/view')
  viewStory(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.viewStory(identityOf(req).id, id);
  }

  @Post('stories/:id/replies')
  replyToStory(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.replyToStory(identityOf(req).id, id, body);
  }

  @Put('stories/:id/reaction')
  reactToStory(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.reactToStory(identityOf(req).id, id, body);
  }

  @Delete('stories/:id')
  deleteStory(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.deleteStory(identityOf(req).id, id);
  }

  // Communities
  @Post('groups')
  createGroup(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.content.createGroup(identityOf(req).id, body);
  }

  @Get('groups/discover')
  discoverGroups(@Req() req: AuthenticatedRequest, @Query('search') search?: string, @Query('limit') limit?: string) {
    return this.content.discoverGroups(identityOf(req).id, { search, limit });
  }

  @Get('groups/mine')
  listMyGroups(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.content.listMyGroups(identityOf(req).id, limit);
  }

  @Get('groups/messages/inbox')
  listGroupMessageInbox(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.content.listGroupMessageInbox(identityOf(req).id, limit);
  }

  @Get('groups/:id/messages')
  listGroupMessages(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Query('limit') limit?: string, @Query('cursor') cursor?: string) {
    return this.content.listGroupMessages(identityOf(req).id, id, { limit, cursor });
  }

  @Post('groups/:id/messages')
  sendGroupMessage(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.sendGroupMessage(identityOf(req).id, id, body);
  }

  @Post('groups/:id/messages/read')
  markGroupMessagesRead(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.markGroupMessagesRead(identityOf(req).id, id);
  }

  @Get('groups/:id')
  getGroup(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.getGroup(identityOf(req).id, id);
  }

  @Patch('groups/:id')
  updateGroup(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.updateGroup(identityOf(req).id, id, body);
  }

  @Delete('groups/:id')
  deleteGroup(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.deleteGroup(identityOf(req).id, id);
  }

  @Post('groups/:id/join')
  joinGroup(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.joinGroup(identityOf(req).id, id);
  }

  @Post('groups/:id/leave')
  leaveGroup(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.leaveGroup(identityOf(req).id, id);
  }

  @Get('groups/:id/members')
  listGroupMembers(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Query('limit') limit?: string) {
    return this.content.listGroupMembers(identityOf(req).id, id, limit);
  }

  @Get('groups/:id/join-requests')
  listJoinRequests(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.listJoinRequests(identityOf(req).id, id);
  }

  @Post('groups/:id/join-requests/:requestId/review')
  reviewJoinRequest(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('requestId') requestId: string,
    @Body() body: unknown,
  ) {
    return this.content.reviewJoinRequest(identityOf(req).id, id, requestId, body);
  }

  @Post('groups/:id/invitations')
  inviteToGroup(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.inviteToGroup(identityOf(req).id, id, body);
  }

  @Patch('groups/:id/members/:userId/status')
  setGroupMemberStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Body() body: unknown,
  ) {
    return this.content.setGroupMemberStatus(identityOf(req).id, id, userId, body);
  }

  @Patch('groups/:id/members/:userId/role')
  setGroupMemberRole(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Body() body: unknown,
  ) {
    return this.content.setGroupMemberRole(identityOf(req).id, id, userId, body);
  }

  @Get('invitations')
  listMyInvitations(@Req() req: AuthenticatedRequest) {
    return this.content.listMyInvitations(identityOf(req).id);
  }

  @Post('invitations/:id/respond')
  respondToInvitation(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.respondToInvitation(identityOf(req).id, id, body);
  }

  // Drafts and publishing
  @Post('drafts')
  saveDraft(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.content.saveDraft(identityOf(req).id, body);
  }

  @Get('drafts')
  listDrafts(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.content.listDrafts(identityOf(req).id, limit);
  }

  @Get('drafts/:id')
  getDraft(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.getDraft(identityOf(req).id, id);
  }

  @Patch('drafts/:id')
  updateDraft(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.updateDraft(identityOf(req).id, id, body);
  }

  @Delete('drafts/:id')
  discardDraft(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.discardDraft(identityOf(req).id, id);
  }

  @Post('drafts/:id/publish')
  publishDraft(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.content.publishDraft(identityOf(req).id, id);
  }

  // Reporting and moderation
  @Post('reports')
  reportContent(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.content.reportContent(identityOf(req).id, body);
  }

  @Get('reports')
  listReports(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.content.listReports(identityOf(req).role, limit);
  }

  @Get('moderation/audit')
  listModerationAudit(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.content.listModerationAudit(identityOf(req).role, limit);
  }

  @Post('reports/:id/review')
  reviewReport(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    const identity = identityOf(req);
    return this.content.reviewReport(id, identity.id, identity.role, body);
  }

  @Post('reports/:id/appeals')
  submitAppeal(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.content.submitAppeal(identityOf(req).id, id, body);
  }

  @Get('reports/mine')
  listMyModerationCases(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.content.listMyModerationCases(identityOf(req).id, limit);
  }

  @Get('appeals/mine')
  listMyAppeals(@Req() req: AuthenticatedRequest, @Query('limit') limit?: string) {
    return this.content.listMyAppeals(identityOf(req).id, limit);
  }

  @Get('appeals')
  listAppeals(
    @Req() req: AuthenticatedRequest,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
  ) {
    return this.content.listAppeals(identityOf(req).role, { status, limit });
  }

  @Post('appeals/:id/review')
  reviewAppeal(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    const identity = identityOf(req);
    return this.content.reviewAppeal(id, identity.id, identity.role, body);
  }
}
