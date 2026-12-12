import { SetMetadata } from '@nestjs/common';
export const PUBLIC_ROUTE_METADATA='fynx:public-route';
export const PublicRoute=()=>SetMetadata(PUBLIC_ROUTE_METADATA,true);
