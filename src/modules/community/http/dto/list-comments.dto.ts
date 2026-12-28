import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { cursorPageShape } from '#/http/cursor';

export class ListCommentsDto extends createZodDto(z.strictObject(cursorPageShape)) {}
