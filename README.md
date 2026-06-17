<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

NestJS API connected to a local PostgreSQL database. The `users` module exposes list, detail, and paginated endpoints with search and filter support.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=your_password
```

The server runs at `http://localhost:3000` by default.

## Users API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | Returns all users (no pagination) |
| GET | `/users/:id` | Returns a single user by id |
| GET | `/users/offset` | Offset-based pagination with search and filters |
| GET | `/users/cursor` | Cursor-based pagination with search and filters |

### Search and filter query params

These params work on both `/users/offset` and `/users/cursor`:

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Case-insensitive match on `name`, `last_name`, or `email` |
| `role` | string | Exact match (e.g. `user`, `admin`, `manager`) |
| `country` | string | Exact match (e.g. `Pakistan`, `USA`) |
| `status` | boolean | `true` or `false` |
| `sortBy` | string | `id`, `name`, `last_name`, `email`, `role`, `country`, `status` (default: `id`) |
| `sortOrder` | string | `asc` or `desc` (default: `asc`) |

Example:

```
GET /users/offset?search=ali&role=user&sortBy=name&sortOrder=asc&offset=0&limit=10
```

See [docs/SORTING-GUIDE.md](docs/SORTING-GUIDE.md) for sorting examples and rules.

## Pagination concept

Pagination splits large result sets into smaller pages so clients do not load every record at once. This project supports two common strategies.

### Offset pagination

Offset pagination uses a **starting position** (`offset`) and **page size** (`limit`).

- **How it works:** Skip the first N records, then return the next batch.
- **Example:** `offset=0&limit=10` returns rows 1–10; `offset=10&limit=10` returns rows 11–20.
- **Best for:** Admin panels, tables with page numbers, and UIs that need total record count.
- **Trade-off:** Performance can drop on very large datasets because the database still has to skip many rows.

**Endpoint:** `GET /users/offset`

| Param | Default | Description |
|-------|---------|-------------|
| `offset` | `0` | Number of records to skip |
| `limit` | `10` | Max records per page (1–100) |

**Example request:**

```
GET /users/offset?offset=0&limit=5&role=admin
```

**Example response:**

```json
{
  "data": [
    {
      "id": 2,
      "name": "Sara",
      "last_name": "Ahmed",
      "email": "sara.ahmed2@gmail.com",
      "role": "admin",
      "country": "Pakistan",
      "status": true
    }
  ],
  "meta": {
    "total": 10,
    "offset": 0,
    "limit": 5,
    "sortBy": "id",
    "sortOrder": "asc",
    "hasMore": true
  }
}
```

Use `meta.total` for total matching records and `meta.hasMore` to know if another page exists. Use `sortBy` and `sortOrder` on `/users/offset` for any allowed field; cursor pagination supports `sortBy=id` only.

### Cursor pagination

Cursor pagination uses a **pointer** to the last seen record instead of a numeric offset.

- **How it works:** Return records with `id` greater than the given cursor, ordered by `id`.
- **Example:** First call uses no cursor; the response includes `nextCursor`. Pass that value as `cursor` on the next request.
- **Best for:** Infinite scroll, mobile feeds, and large datasets where stable, efficient paging matters.
- **Trade-off:** You do not get a total count or arbitrary page jumps (e.g. “go to page 7”) as easily as with offset pagination.

**Endpoint:** `GET /users/cursor`

| Param | Default | Description |
|-------|---------|-------------|
| `cursor` | — | Last `id` from the previous page; omit on the first request |
| `limit` | `10` | Max records per page (1–100) |

**First page:**

```
GET /users/cursor?limit=5&country=Pakistan
```

**Example response:**

```json
{
  "data": [
    { "id": 1, "name": "Ali", "country": "Pakistan" },
    { "id": 2, "name": "Sara", "country": "Pakistan" }
  ],
  "meta": {
    "limit": 5,
    "cursor": null,
    "nextCursor": 4,
    "hasMore": true
  }
}
```

**Next page** (use `nextCursor` from the previous response):

```
GET /users/cursor?limit=5&cursor=4&country=Pakistan
```

When `meta.hasMore` is `false`, you have reached the end of the result set.

### Offset vs cursor — when to use which

| | Offset | Cursor |
|---|--------|--------|
| Page numbers | Yes | No |
| Total count | Yes | No |
| Infinite scroll | Possible | Ideal |
| Large datasets | Can get slower | Stays more stable |
| Jump to arbitrary page | Yes | No |

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
