import { z } from 'zod';

export const SORTABLE_FIELDS = [
  'id',
  'name',
  'last_name',
  'email',
  'role',
  'country',
  'status',
] as const;

export const UserSortSchema = z.object({
  sortBy: z.enum(SORTABLE_FIELDS).default('id'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type UserSortDto = z.infer<typeof UserSortSchema>;

// Shared filters for /users/offset and /users/cursor
export const UserFilterSchema = z
  .object({
    search: z.string().trim().min(1).optional(),
    role: z.string().trim().min(1).optional(),
    country: z.string().trim().min(1).optional(),
    status: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
  })
  .merge(UserSortSchema);

export type UserFilterDto = z.infer<typeof UserFilterSchema>;

// GET /users/offset
export const OffsetPaginationSchema = UserFilterSchema.extend({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type OffsetPaginationDto = z.infer<typeof OffsetPaginationSchema>;

// GET /users/cursor
export const CursorPaginationSchema = UserFilterSchema.extend({
  cursor: z.coerce.number().int().min(0).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type CursorPaginationDto = z.infer<typeof CursorPaginationSchema>;

// GET /users/:id
export const UserIdSchema = z.coerce.number().int().positive();
