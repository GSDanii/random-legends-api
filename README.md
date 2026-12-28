# Random Legends API

[![CI](https://github.com/GSDanii/random-legends-api/actions/workflows/ci.yml/badge.svg)](https://github.com/GSDanii/random-legends-api/actions/workflows/ci.yml)

A League of Legends REST API: a searchable catalogue of champions, random builds, favourites, and a
community where players share and discuss builds. Built with TypeScript, NestJS, PostgreSQL and TypeORM.

It is a personal project that rebuilds an old Express and MongoDB back end from scratch, with explicit
architecture boundaries and tests against a real database.

**Contents:** [Quick start](#quick-start) · [Endpoints](#endpoints) · [Architecture](#architecture) ·
[Data model](#data-model) · [Decisions and trade-offs](#decisions-and-trade-offs) · [Tests](#tests) ·
[Development](#development) · [Roadmap](#roadmap)

## Quick start

Requires Docker with Compose.

```sh
git clone https://github.com/GSDanii/random-legends-api.git && cd random-legends-api
cp .env.example .env
docker compose up --build -d --wait
docker compose run --rm sync
```

The last command downloads the current catalogue from Riot's public static data; no API key is needed.
The API listens on `http://localhost:3000`, with interactive documentation at
[`/docs`](http://localhost:3000/docs).

```sh
curl "http://localhost:3000/api/v1/random-build?tag=Mage"
```

A random build is one champion, one pair of boots and five different legendary items (shortened here):

```json
{
  "champion": {
    "id": "Swain",
    "name": "Swain",
    "title": "the Noxian Grand General",
    "tags": ["Mage", "Support"],
    "imageUrl": "https://ddragon.leagueoflegends.com/cdn/16.24.1/img/champion/Swain.png"
  },
  "boots": {
    "id": 3020,
    "name": "Sorcerer's Shoes",
    "gold": 1100,
    "imageUrl": "https://ddragon.leagueoflegends.com/cdn/16.24.1/img/item/3020.png"
  },
  "items": [
    {
      "id": 6610,
      "name": "Sundered Sky",
      "gold": 3100,
      "imageUrl": "https://ddragon.leagueoflegends.com/cdn/16.24.1/img/item/6610.png"
    }
  ]
}
```

## Endpoints

Paths are relative to `/api/v1`, except the health checks.

| Method | Path                                | Access          | Purpose                                                  |
| ------ | ----------------------------------- | --------------- | -------------------------------------------------------- |
| POST   | `/auth/register`                    | public          | Create a user                                            |
| POST   | `/auth/login`                       | public          | Open a session                                           |
| POST   | `/auth/refresh`                     | public          | Rotate the pair of tokens                                |
| POST   | `/auth/logout`                      | token           | Revoke the session                                       |
| GET    | `/users/me`                         | token           | Current user                                             |
| GET    | `/champions`                        | public          | List by `tag` and `search`, with `page` and `pageSize`   |
| GET    | `/champions/:id`                    | public          | Lore, stats, tips and skins                              |
| GET    | `/random-build`                     | public          | Random champion, boots and items; optional `tag`         |
| GET    | `/users/me/favourite-champions`     | token           | Favourites, newest first                                 |
| PUT    | `/users/me/favourite-champions/:id` | token           | Add a favourite                                          |
| DELETE | `/users/me/favourite-champions/:id` | token           | Remove a favourite                                       |
| GET    | `/posts`                            | public          | Newest first, by `championId`, with `cursor` and `limit` |
| GET    | `/posts/:id`                        | public          | One post, with its build                                 |
| POST   | `/posts`                            | token           | Publish a post, with or without a build                  |
| PUT    | `/posts/:id`                        | author          | Replace its content                                      |
| DELETE | `/posts/:id`                        | author or admin | Delete it with its comments                              |
| GET    | `/posts/:id/comments`               | public          | Oldest first, with `cursor` and `limit`                  |
| POST   | `/posts/:id/comments`               | token           | Comment on a post                                        |
| DELETE | `/comments/:id`                     | author or admin | Delete a comment                                         |
| GET    | `/health/live`                      | public          | The process is running                                   |
| GET    | `/health/ready`                     | public          | The database answers (503 if not)                        |

Errors are [problem documents](https://www.rfc-editor.org/rfc/rfc9457) with a stable `code`:

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "code": "champion_not_found",
  "detail": "The champion does not exist"
}
```

## Architecture

A modular monolith with hexagonal boundaries and separate commands and queries. Arrows are source code
dependencies: they always point inwards.

```mermaid
flowchart LR
  http["HTTP<br/>controllers, guards, DTOs"] --> application["Application<br/>handlers, ports"]
  infrastructure["Infrastructure<br/>TypeORM, Argon2, JWT, Data Dragon"] -->|implements ports| application
  application --> domain["Domain<br/>rules, value objects, errors"]
```

Domain and application code import no framework or library. A module can only import the small contracts
another one publishes, and only from its infrastructure: that is how a post gets the name of its author
without reading the users table. [ESLint enforces both rules](eslint.config.mjs), locally and in CI.

- **Writes** go `Command -> Handler -> Repository`, through an aggregate where there are rules to protect.
- **Reads** go `Query -> Handler -> Finder` and return exactly what the endpoint shows.

To follow one request through the layers, start with refreshing a session:
[controller](src/modules/identity-access/http/controllers/refresh.controller.ts),
[handler](src/modules/identity-access/application/commands/refresh-session.handler.ts),
[port](src/modules/identity-access/application/ports/session.repository.ts) and
[repository](src/modules/identity-access/infrastructure/persistence/typeorm-session.repository.ts).

```text
src/
  building-blocks/   technical pieces shared by the modules, no business rules
  config/            environment validated at startup
  database/          data source and migrations
  http/              error filter, logging, health, decorators
  modules/
    identity-access/ users, sessions and tokens
    champions/       catalogue, random builds and favourites
    community/       posts, comments and who can change them
      domain/  application/  http/  infrastructure/
```

## Data model

```mermaid
erDiagram
  users ||--o{ sessions : opens
  sessions ||--o{ refresh_tokens : rotates
  users ||--o{ favourite_champions : marks
  champions ||--o{ favourite_champions : "is marked in"
  champions ||--o{ champion_skins : has
  users ||--o{ posts : writes
  champions |o--o{ posts : "is built in"
  posts ||--o{ post_items : lists
  items ||--o{ post_items : "is used in"
  posts ||--o{ comments : receives
  users ||--o{ comments : writes
```

One more table stands alone: `catalog_sync`, a single row with the synchronised version.
The schema only changes through [migrations](src/database/migrations).

## Decisions and trade-offs

### General

- **Handlers throw, controllers do not handle errors.** Each expected failure is a class with a stable
  code, thrown by the handler or the domain, and [one filter](src/http/problem-details.filter.ts) turns it
  into HTTP. Any error rolls its transaction back. The cost: a signature does not say what it can throw,
  so the e2e tests cover every failure.
- **Zod checks the shape, the domain checks the rules.** Requests reject unknown fields.
- **Few abstractions on purpose.** There is no event bus or CQRS library, and the catalogue has no
  aggregates: it is reference data with no rules of its own to protect.

### Identity and access

- **The database guarantees uniqueness**, case-insensitively, so simultaneous registrations cannot
  both succeed.
- **Passwords** are hashed with Argon2id. A login with an unknown email still verifies a hash, and
  answers exactly like a wrong password.
- **Strict refresh tokens.** A refresh token works once, and using it again revokes the whole session,
  including the newest token. The cost: clients must not refresh in parallel, and a lost response means
  logging in again. Refresh tokens last 7 days, a session never outlives 30, and only their SHA-256 is
  stored.
- **Logout does not invalidate access tokens.** They are not looked up in the database, so one stays
  valid until it expires, at most 15 minutes later.
- **The rate limit lives in memory.** It is only correct for a single instance, and behind a reverse
  proxy it would need that proxy to be trusted to see client addresses.

### Champions

- **The catalogue is a local copy.** Requests never wait for Riot, and the API keeps working when Riot
  is down. The cost is running `sync` after each patch.
- **A synchronisation is all or nothing.** It downloads and validates everything before opening the
  transaction, and two at once do not overlap. Champions are never deleted, because they may be
  someone's favourite; items that disappear are no longer used in builds.
- **Which items a build can use is a deduction.** Data Dragon mixes in items from other game modes
  without documenting how to tell them apart. [The rule](src/modules/champions/domain/item.ts) lives in
  one place.
- **No index on search or tag.** With fewer than 200 champions, reading the table is cheaper.
- **Favourites use `PUT` and `DELETE`**, so repeating a request changes nothing.

### Community

- **Permissions are a domain rule.** The [post](src/modules/community/domain/post.ts) decides who can edit
  or delete it; the guard only says who is asking. Administrators can delete, never rewrite.
- **There is no endpoint to become an administrator**, only a command (`docker compose run --rm promote
<email>`). The role travels in the access token, so a change takes up to 15 minutes to apply.
- **Cursors for posts, pages for champions.** New posts arrive while someone reads, and numbered pages
  would repeat some. The cost is having no total and no jump to page 7.
- **A build stores ids, not content.** It must exist in the catalogue, and is shown with current names
  and images.
- **The last edit wins.** Only the author can edit, so a version check would add little.
- **Text is stored as written.** Escaping belongs to whoever renders it.
- **There is no limit on how much a user can publish.** A public deployment would need one.

## Tests

| Kind | What it covers                                                                       |
| ---- | ------------------------------------------------------------------------------------ |
| Unit | Handlers only, with in-memory fakes: that is where the decisions are                 |
| E2E  | HTTP against a real PostgreSQL: SQL, constraints, locks, concurrency and every error |

Value objects, mappers and controllers have no unit tests of their own: they are exercised through the
handlers and the e2e tests. Tests never call Riot; a local server stands in for Data Dragon.

```sh
npm test
npm run test:e2e
```

`test:e2e` starts a throwaway database in Docker and refuses to empty one whose name does not end in
`_test`.

## Development

Requires Node 24 and Docker.

```sh
npm ci
cp .env.example .env
docker compose up -d --wait db
npm run migration:run
npm run catalog:sync
npm run start:dev
```

`npm run lint`, `npm run typecheck` and `npm run format:check` are the static checks. CI runs them with
all the tests, the build and the Docker image.

The environment is validated at startup: a missing or invalid variable stops the process and names it.

| Variable                        | Default                               | Purpose                                                   |
| ------------------------------- | ------------------------------------- | --------------------------------------------------------- |
| `DATABASE_URL`                  | required                              | PostgreSQL connection                                     |
| `JWT_SECRET`                    | required                              | At least 32 characters. Change the example value          |
| `JWT_ISSUER`, `JWT_AUDIENCE`    | `random-legends-api`                  | Checked on every access token                             |
| `AUTH_RATE_LIMIT`               | `10`                                  | Requests per minute and IP on register, login and refresh |
| `DATA_DRAGON_URL`               | `https://ddragon.leagueoflegends.com` | Source of the catalogue and its images                    |
| `PORT`, `LOG_LEVEL`, `NODE_ENV` | `3000`, `info`, `development`         | Server settings                                           |

## Roadmap

- [x] Base, identity and access
- [x] Champions: catalogue, random builds and favourites
- [x] Community: posts and comments with authorship and permissions
- [ ] Players: linked Riot ID, league, recent matches and weekly champion rotation

## Disclaimer

This project is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or
anyone officially involved in producing or managing Riot Games properties. League of Legends and Riot
Games are trademarks or registered trademarks of Riot Games, Inc.
