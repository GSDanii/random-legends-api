import { refreshTokenSchema } from '#user/infrastructure/config/schema/refresh-token.schema';
import { sessionSchema } from '#user/infrastructure/config/schema/session.schema';
import { userSchema } from '#user/infrastructure/config/schema/user.schema';

export const schemas = [userSchema, sessionSchema, refreshTokenSchema];
