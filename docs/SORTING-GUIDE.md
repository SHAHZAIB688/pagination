# Sorting Guide

Sorting is available on both paginated user endpoints. No new routes were added.

## Query params

| Param | Default | Allowed values |
|-------|---------|----------------|
| `sortBy` | `id` | `id`, `name`, `last_name`, `email`, `role`, `country`, `status` |
| `sortOrder` | `asc` | `asc`, `desc` |

Works together with existing filters: `search`, `role`, `country`, `status`.

## Offset pagination (any sort field)

Use `/users/offset` when you need sorting by name, email, role, etc.

```
GET /users/offset?offset=0&limit=5&sortBy=name&sortOrder=asc
GET /users/offset?limit=10&sortBy=country&sortOrder=desc&role=user
GET /users/offset?search=ali&sortBy=email&sortOrder=asc
```

**Example response meta:**

```json
{
  "meta": {
    "total": 50,
    "offset": 0,
    "limit": 5,
    "sortBy": "name",
    "sortOrder": "asc",
    "hasMore": true
  }
}
```

## Cursor pagination (id sort only)

Cursor paging uses record `id` as the pointer. So cursor mode only supports:

```
sortBy=id
```

Examples:

```
GET /users/cursor?limit=5&sortOrder=asc
GET /users/cursor?limit=5&cursor=10&sortOrder=desc
```

If you send another field, API returns `400`:

```
GET /users/cursor?sortBy=name
```

```json
{
  "message": "Cursor pagination supports sortBy=id only. Use /users/offset for other sort fields."
}
```

## How it works in code

### 1. Zod validates sort params

File: `src/users/dto/users.dto.ts`

```typescript
export const UserSortSchema = z.object({
  sortBy: z.enum(SORTABLE_FIELDS).default('id'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});
```

Only whitelisted columns are allowed. Invalid values return `400`.

### 2. Service applies SQL ORDER BY

File: `src/users/users.service.ts`

```typescript
qb.orderBy('user.name', 'ASC');
qb.addOrderBy('user.id', 'ASC'); // tie-breaker for stable pages
```

When sorting by a non-unique field (like `name`), `id` is added as a second sort so pages stay stable.

### 3. Safe column mapping

Sort field names from the URL are mapped to database columns through a whitelist:

```typescript
const SORTABLE_COLUMNS = {
  name: 'user.name',
  email: 'user.email',
  // ...
};
```

This prevents SQL injection from user input.

## Postman checklist

1. Sort by name ascending  
   `GET /users/offset?sortBy=name&sortOrder=asc&limit=5`

2. Sort by country descending  
   `GET /users/offset?sortBy=country&sortOrder=desc&limit=5`

3. Sort + filter together  
   `GET /users/offset?role=admin&sortBy=email&sortOrder=asc`

4. Invalid sort field (should fail)  
   `GET /users/offset?sortBy=phone`

5. Cursor with wrong sort (should fail)  
   `GET /users/cursor?sortBy=name`

## Offset vs cursor for sorting

| Need | Use |
|------|-----|
| Sort by name, email, role, country | `/users/offset` |
| Infinite scroll sorted by id | `/users/cursor` |
| Page numbers + total count + custom sort | `/users/offset` |

## Related files

- `src/users/dto/users.dto.ts` — sort validation
- `src/users/users.service.ts` — ORDER BY logic
- `docs/ZOD-LEARNING.md` — how Zod validates query params
