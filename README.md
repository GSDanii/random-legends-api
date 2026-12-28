# Random Legends API

A League of Legends REST API built with TypeScript, NestJS, PostgreSQL and TypeORM. It is a personal
project that rebuilds an old Express and MongoDB back end from scratch.

The current phase covers identity and access: registration, login with short-lived JWT access tokens,
rotating refresh tokens, logout and the current user.

## Quick start

Requires Docker with Compose.

```sh
git clone https://github.com/GSDanii/random-legends-api.git && cd random-legends-api
cp .env.example .env
docker compose up --build
```

The API listens on `http://localhost:3000`, with interactive documentation at
[`/docs`](http://localhost:3000/docs). Migrations run before the API starts. Change `JWT_SECRET`
anywhere other than your own machine.

| Method | Path                    | Access | Purpose                           |
| ------ | ----------------------- | ------ | --------------------------------- |
| POST   | `/api/v1/auth/register` | public | Create a user                     |
| POST   | `/api/v1/auth/login`    | public | Open a session                    |
| POST   | `/api/v1/auth/refresh`  | public | Rotate the pair of tokens         |
| POST   | `/api/v1/auth/logout`   | token  | Revoke the session                |
| GET    | `/api/v1/users/me`      | token  | Current user                      |
| GET    | `/health/live`          | public | The process is running            |
| GET    | `/health/ready`         | public | The database answers (503 if not) |

Errors are [problem documents](https://www.rfc-editor.org/rfc/rfc9457) with a stable `code`.

## Architecture

A modular monolith with hexagonal boundaries and separate commands and queries.

```text
  HTTP (controllers, guards, DTOs)      Infrastructure (TypeORM, Argon2, JWT)
                 |                                     |
                 v                                     | implements ports
            Application (command and query handlers, ports) <---+
                 |
                 v
              Domain (aggregates, value objects, errors)
```

Writes go `Command -> Handler -> Repository -> Aggregate`; reads go
`Query -> Handler -> Finder -> Projection`. Domain and application code import no framework or
library; ESLint enforces it, locally and in CI.

```text
src/
  building-blocks/{domain,application,infrastructure}/   technical pieces, no business rules
  config/                                                environment validated at startup
  database/                                              data source and migrations
  http/                                                  error filter, logging, health, decorators
  modules/identity-access/{domain,application,http,infrastructure}/
```

## Decisions and trade-offs

- **Expected failures are values.** Handlers return a `Result`; one filter maps it to HTTP. A failed
  result rolls its transaction back.
- **Zod checks the shape, the domain checks the rules.** Request bodies reject unknown fields, and
  each rule lives in one value object.
- **The database guarantees uniqueness**, case-insensitively, so simultaneous registrations cannot
  both succeed.
- **Passwords** are hashed with Argon2id. A login with an unknown email still verifies a hash, and
  answers exactly like a wrong password.
- **Strict refresh tokens.** A refresh token works once. Using it again revokes the whole session,
  including the newest token. Two simultaneous refreshes with the same token therefore sign the client
  out: clients must not refresh in parallel, and a lost response means logging in again. Refresh tokens
  last 7 days and a session never outlives 30. Only their SHA-256 is stored.
- **Logout does not invalidate access tokens.** They are not looked up in the database, so one stays
  valid until it expires, at most 15 minutes later.
- **The rate limit lives in memory** (10 requests per minute and IP on register, login and refresh,
  set with `AUTH_RATE_LIMIT`). It is only correct for a single instance, and behind a reverse proxy it
  would need the proxy to be trusted to see client addresses.

## Development

Requires Node 24 and Docker.

```sh
npm ci
cp .env.example .env
docker compose up -d db
npm run migration:run
npm run start:dev
```

| Command                                                     | Does                                   |
| ----------------------------------------------------------- | -------------------------------------- |
| `npm test`                                                  | Unit tests of the handlers, with fakes |
| `npm run test:e2e`                                          | HTTP tests against a real PostgreSQL   |
| `npm run lint`, `npm run typecheck`, `npm run format:check` | Static checks                          |
| `npm run build`                                             | Compile to `dist/`                     |

`test:e2e` starts a throwaway database in Docker and refuses to empty one whose name does not end in
`_test`.

## Roadmap

1. Base and identity and access (done).
2. Champions: catalogue synchronised from Data Dragon, filters, pagination, random pick, favourites.
3. Community: posts and comments with authorship and permissions.
4. Players: linked Riot ID, league, recent matches and champion rotation.

## Disclaimer

This project is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or
anyone officially involved in producing or managing Riot Games properties. League of Legends and Riot
Games are trademarks or registered trademarks of Riot Games, Inc.
