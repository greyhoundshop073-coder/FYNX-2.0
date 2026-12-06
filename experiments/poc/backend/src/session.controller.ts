import { Controller,Get,Headers,Param } from '@nestjs/common';
import { SessionService } from './session.service';
@Controller('poc') export class SessionController{constructor(private readonly sessions:SessionService){}
 @Get('me') me(@Headers('authorization') authorization?:string){const token=authorization?.startsWith('Bearer ')?authorization.slice(7):undefined;const session=this.sessions.authenticate(token);return {subjectId:session.subjectId,synthetic:true};}
 @Get('users/:ownerId/private') privateResource(@Param('ownerId') ownerId:string,@Headers('authorization') authorization?:string){const token=authorization?.startsWith('Bearer ')?authorization.slice(7):undefined;return this.sessions.getPrivateResource(ownerId,token);}
}
