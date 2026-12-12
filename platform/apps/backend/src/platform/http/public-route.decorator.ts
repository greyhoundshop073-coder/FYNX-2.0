import { SetMetadata } from '@nestjs/common';

/** Marks an endpoint as intentionally callable without a bearer session. */
export const PUBLIC_ROUTE_METADATA = 'fynx:public-route';
export const PublicRoute = () => SetMetadata(PUBLIC_ROUTE_METADATA, true);
