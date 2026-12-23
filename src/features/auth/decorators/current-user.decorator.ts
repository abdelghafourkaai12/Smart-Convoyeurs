import { createParamDecorator } from '@nestjs/common';

export const CurrentUser = createParamDecorator((data, ctx) => {
  const request = ctx.switchToHttp().getRequest();
  if (!request.user) {
    throw new Error(
      'CurrentUser utilisé sur une route non protégée par JwtAuthGuard',
    );
  }
  return data ? request.user[data] : request.user;
});
