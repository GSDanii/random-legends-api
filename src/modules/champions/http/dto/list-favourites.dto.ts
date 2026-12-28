import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { paginationShape } from './pagination';

export class ListFavouritesDto extends createZodDto(z.strictObject(paginationShape)) {}
