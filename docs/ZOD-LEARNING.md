# Learn Zod in This Project

This project uses **Zod** for request validation. Your API routes and responses are unchanged.

## Where to look

| File | Purpose |
|------|---------|
| `src/users/dto/users.dto.ts` | All Zod schemas + TypeScript types |
| `src/common/pipes/zod-validation.pipe.ts` | Runs Zod validation in NestJS |
| `src/users/users.controller.ts` | How schema is attached to each route |

## How validation works (3 steps)

1. **Define schema** in `users.dto.ts`
2. **Attach pipe** in controller: `@Query(new ZodValidationPipe(MySchema))`
3. **Use typed data** in service: `query: MyDto`

## Example schema

```typescript
export const OffsetPaginationSchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type OffsetPaginationDto = z.infer<typeof OffsetPaginationSchema>;
```

## Why `z.coerce.number()`?

Query params always arrive as strings:

```
/users/offset?offset=0&limit=10
```

Zod converts them:

- `"10"` -> `10`

## Try in Postman

**Valid**

```
GET /users/offset?offset=0&limit=5&role=admin
```

**Invalid (returns 400)**

```
GET /users/offset?limit=999
GET /users/abc
```

## Add validation to a new field

1. Open `src/users/dto/users.dto.ts`
2. Add field to schema:

```typescript
phone: z.string().min(5).optional(),
```

3. Use it in service filter logic

No route change needed.

## Common Zod methods

| Method | Example | Meaning |
|--------|---------|---------|
| `z.string()` | `z.string()` | Must be string |
| `z.coerce.number()` | `z.coerce.number()` | Convert to number |
| `.optional()` | `z.string().optional()` | Field can be missing |
| `.default(10)` | `z.coerce.number().default(10)` | Fallback value |
| `.min()` / `.max()` | `.min(1).max(100)` | Range check |
| `.enum()` | `z.enum(['a', 'b'])` | Allowed values only |
| `.extend()` | `BaseSchema.extend({...})` | Reuse schema |

## Practice exercise (done in this project)

Sorting is implemented with `sortBy` and `sortOrder`.

See [SORTING-GUIDE.md](./SORTING-GUIDE.md) for examples and Postman tests.
