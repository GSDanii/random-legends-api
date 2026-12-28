# Random Legends API

[![CI](https://github.com/GSDanii/random-legends-api/actions/workflows/ci.yml/badge.svg)](https://github.com/GSDanii/random-legends-api/actions/workflows/ci.yml)

A League of Legends REST API: a searchable catalogue of champions, random builds, favourites, a
community where players share and discuss builds, and the league and matches of a linked Riot account. Built with TypeScript, NestJS, PostgreSQL and TypeORM.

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
Only the Riot account and the champion rotation need one: see [Riot API key](#riot-api-key).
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
    "imageUrl": "https://ddragon.leagueoflegends.com/cdn/16.24.1/img/champion/Swain.png",
    "portraitUrl": "https://ddragon.leagueoflegends.com/cdn/img/champion/loading/Swain_0.jpg"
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

| Method | Path                                                                   | Access          | Purpose                                                  |
| ------ | ---------------------------------------------------------------------- | --------------- | -------------------------------------------------------- |
| POST   | `/auth/register`                                                       | public          | Create a user                                            |
| POST   | `/auth/login`                                                          | public          | Open a session                                           |
| POST   | `/auth/refresh`                                                        | public          | Rotate the pair of tokens                                |
| POST   | `/auth/logout`                                                         | token           | Revoke the session                                       |
| GET    | `/users/me`                                                            | token           | Current user                                             |
| GET    | `/champions`                                                           | public          | List by `tag` and `search`, with `page` and `pageSize`   |
| GET    | `/champions/:id`                                                       | public          | Lore, stats, tips and skins                              |
| GET    | `/random-build`                                                        | public          | Random champion, boots and items; optional `tag`         |
| GET    | `/champion-rotation`                                                   | public          | This week's free champions                               |
| GET    | `/users/me/favourite-champions`                                        | token           | Favourites, newest first                                 |
| PUT    | `/users/me/favourite-champions/:id`                                    | token           | Add a favourite                                          |
| DELETE | `/users/me/favourite-champions/:id`                                    | token           | Remove a favourite                                       |
| PUT    | `/users/me/riot-account`                                               | token           | Link a Riot ID, or replace it                            |
| GET    | `/users/me/riot-account`                                               | token           | The linked account                                       |
| DELETE | `/users/me/riot-account`                                               | token           | Unlink it                                                |
| GET    | `/users/me/riot-account/league`                                        | token           | Solo and flex rank                                       |
| GET    | `/users/me/riot-account/matches`                                       | token           | Recent matches by `type`, with both teams, paginated     |
| GET    | `/users/me/riot-account/matches/:matchId`                              | token           | One match, its players and both teams                    |
| GET    | `/users/me/riot-account/matches/:matchId/participants/:number`         | token           | Riot ID and rank of one of its players                   |
| GET    | `/users/me/riot-account/matches/:matchId/participants/:number/matches` | token           | Recent matches of that player                            |
| GET    | `/posts`                                                               | public          | Newest first, by `championId`, with `cursor` and `limit` |
| GET    | `/posts/:id`                                                           | public          | One post, with its build                                 |
| POST   | `/posts`                                                               | token           | Publish a post, with or without a build                  |
| PUT    | `/posts/:id`                                                           | author          | Replace its content                                      |
| DELETE | `/posts/:id`                                                           | author or admin | Delete it with its comments                              |
| GET    | `/posts/:id/comments`                                                  | public          | Oldest first, with `cursor` and `limit`                  |
| POST   | `/posts/:id/comments`                                                  | token           | Comment on a post                                        |
| DELETE | `/comments/:id`                                                        | author or admin | Delete a comment                                         |
| GET    | `/health/live`                                                         | public          | The process is running                                   |
| GET    | `/health/ready`                                                        | public          | The database answers (503 if not)                        |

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
  infrastructure["Infrastructure<br/>controllers, repositories, wrappers"] --> application["Application<br/>one command or query per use case"]
  application --> domain["Domain<br/>entities, rules, abstract repositories"]
  infrastructure -->|implements repositories| domain
```

Domain and application code import no framework or library. A context can only use the `*-getter` services
another one exports: that is how a post gets the name of its author without reading the users table.
[ESLint enforces both rules](eslint.config.mjs), locally and in CI.

Every use case has its own folder, with a command or a query, its handler and its unit test. To follow one
through the layers, start with refreshing a session:
[controller](src/user/infrastructure/controller/auth/refresh-session/refresh-session.controller.ts),
[handler](src/user/application/auth/refresh-session/refresh-session.handler.ts),
[entity](src/user/domain/entity/session.entity.ts) and
[transaction](src/user/infrastructure/service/rotate-refresh-token.typeorm-transactional-service.ts).

```text
src/
  user/              users, sessions and tokens
  champion/          catalogue, random builds and favourites
  community/         posts, comments and who can change them
  player/            linked Riot account, league and matches
    application/     <entity>/<use-case>/ with its command or query, and its handler
    domain/          entity, value-object, repository, service
    infrastructure/  controller, config, repository, service
    player.module.ts  controllers.ts  handlers.ts  repositories.ts  schemas.ts  services.ts
  shared/            exceptions, error filter, wrappers, decorators
  commands/          command line entry points
  config/            environment validated at startup
  database/          data source and migrations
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
  users ||--o| riot_accounts : links
```

Three more tables stand alone: `summoner_spells`, `runes` and `catalog_sync`, a single row with the
synchronised version. Matches are not stored.
The schema only changes through [migrations](src/database/migrations).

## Decisions and trade-offs

### General

- **Handlers throw, controllers do not handle errors.** Each expected failure is a class with a stable
  code, thrown by the handler or the domain, and [one filter](src/shared/infrastructure/filter/exception.filter.ts) turns it
  into HTTP. Any error rolls its transaction back. The cost: a signature does not say what it can throw,
  so the e2e tests cover every failure.
- **Joi checks the shape, the domain checks the rules.** Requests reject unknown fields.
- **External calls go through a wrapper.** [The one for Data Dragon](src/shared/infrastructure/wrapper/data-dragon-wrapper.ts)
  owns the request, its time limit, the log and the error. Repositories only know paths.
- **Transactions are explicit.** Each one is a `*.transactional-service.ts` that the handler calls, and it holds
  no network call.
- **Few abstractions on purpose.** There is no event bus or CQRS library.

### Identity and access

- **The database guarantees uniqueness**, case-insensitively, so simultaneous registrations cannot
  both succeed. Handlers check first, to name the field that is taken; the loser of an exact tie gets a
  generic `conflict`.
- **Passwords** are hashed with Argon2id. A login with an unknown email still verifies a hash, and
  answers exactly like a wrong password.
- **Strict refresh tokens.** A refresh token works once, and using it again revokes the whole session,
  including the newest token. The cost: clients must not refresh in parallel, and a lost response means
  logging in again. Refresh tokens last 7 days, a session never outlives 30, and only their SHA-256 is
  stored.
- **Logout does not invalidate access tokens.** They are not looked up in the database, so one stays
  valid until it expires, at most 15 minutes later.
- **The rate limit lives in memory.** It is only correct for a single instance.
- **Proxies are not trusted by default.** Behind a reverse proxy every client would share one address, and
  so one rate limit. `TRUST_PROXY_HOPS` says how many proxies to trust. It must match the real number, and
  the API must only be reachable through them: otherwise clients could choose their own address.

### Champions

- **The catalogue is a local copy.** Requests never wait for Riot, and the API keeps working when Riot
  is down. The cost is running `sync` after each patch, and after an upgrade that adds to the catalogue:
  until then, summoner spells and runes have no name or image.
- **A synchronisation is all or nothing.** It downloads and validates everything before opening the
  transaction, and two at once do not overlap. Champions are never deleted, because they may be
  someone's favourite, and neither are summoner spells or runes, which old matches use; items that
  disappear are no longer used in builds.
- **Which items a build can use is a deduction.** Data Dragon mixes in items from other game modes
  without documenting how to tell them apart. [The rule](src/champion/domain/entity/item.entity.ts) lives in
  one place.
- **No index on search or tag.** With fewer than 200 champions, reading the table is cheaper.
- **Favourites use `PUT` and `DELETE`**, so repeating a request changes nothing.

### Community

- **Permissions are a domain rule.** The [post](src/community/domain/entity/post.entity.ts) decides who can edit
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

### Players

- **A linked account is not proof of ownership.** That takes Riot's own sign-in, which is only given to approved
  products. So only the user who linked it can see it, and two users can link the same one.
- **Other players are only reached through a match played with them.** There is no player search, and no answer
  carries Riot's internal identifiers. What is shown of them stays in memory for at most an hour and is never saved.
- **Players that the game hides stay hidden**, and custom games are never shown: Riot asks for both. A match
  where a rival was hidden is left out of their list, as it would tell who they were, so a page of a rival can
  bring fewer matches than asked.
- **Items may have no name.** The catalogue only keeps what a build can use, but every item has its picture.
- **Matches are cached in memory, not stored.** A match never changes and carries data of ten people, so it is
  kept for an hour, up to 500 of them, and nothing of other players reaches the database. A page of five costs
  six calls to Riot the first time and one while cached. The cost: after a restart or an hour it costs six again,
  and a development key allows 100 calls every two minutes.
- **One request brings a whole page.** Each match carries both teams, so a client does not need one call per
  match. [The match](src/player/domain/value-object/finished-match.value-object.ts) works out the kill
  participation and what its owner did better than anyone, without sending the numbers of the others.
- **What Riot leaves out is `null`.** Old matches and odd modes miss fields: they are answered without them
  rather than with a made up zero. Arena has no `teams`, as Riot does not describe its subteams.
- **No score and no MVP.** Riot forbids alternatives to its ranking, and a score per match could be one.
- **League and rotation are cached in memory**, for a minute and an hour. Requests that arrive together share
  one call, and failures are not kept.
- **Riot's limits are respected.** [The wrapper](src/shared/infrastructure/wrapper/riot-wrapper.ts) retries once
  after a network or server error, never after a refusal. When Riot answers 429 it stops calling that host for as
  long as Riot asks, and the API answers 503 with `Retry-After`.

## Tests

| Kind | What it covers                                                                       |
| ---- | ------------------------------------------------------------------------------------ |
| Unit | Handlers only, with mocks of the repositories                                        |
| E2E  | HTTP against a real PostgreSQL: SQL, constraints, locks, concurrency and every error |

Value objects, mappers and controllers have no unit tests of their own: they are exercised through the
handlers and the e2e tests. Tests never call Riot; local servers stand in for Data Dragon and for the Riot API.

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

| Variable                        | Default                               | Purpose                                                     |
| ------------------------------- | ------------------------------------- | ----------------------------------------------------------- |
| `DATABASE_URL`                  | required                              | PostgreSQL connection                                       |
| `JWT_SECRET`                    | required                              | At least 32 characters. Change the example value            |
| `JWT_ISSUER`, `JWT_AUDIENCE`    | `random-legends-api`                  | Checked on every access token                               |
| `AUTH_RATE_LIMIT`               | `10`                                  | Requests per minute and IP on register, login and refresh   |
| `TRUST_PROXY_HOPS`              | `0`                                   | Reverse proxies in front of the API, from 0 to 5            |
| `DATA_DRAGON_URL`               | `https://ddragon.leagueoflegends.com` | Source of the catalogue and its images                      |
| `RIOT_API_KEY`                  | none                                  | Optional. Riot account and champion rotation                |
| `RIOT_API_URL`                  | `https://{host}.api.riotgames.com`    | `{host}` is replaced by a platform or a region              |
| `RIOT_RATE_LIMIT`               | `30`                                  | Requests per minute and IP on each endpoint that calls Riot |
| `PORT`, `LOG_LEVEL`, `NODE_ENV` | `3000`, `info`, `development`         | Server settings                                             |

### Riot API key

Without `RIOT_API_KEY` everything else works, and the endpoints that call Riot answer 503. To use them, get a
development key from the [Riot developer portal](https://developer.riotgames.com), write it in `.env` and restart the
API. Development keys last 24 hours, and Riot does not allow serving the public with one.

## Roadmap

- [x] Base, identity and access
- [x] Champions: catalogue, random builds and favourites
- [x] Community: posts and comments with authorship and permissions
- [x] Players: linked Riot ID, league, recent matches and weekly champion rotation

## Disclaimer

This project is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or
anyone officially involved in producing or managing Riot Games properties. League of Legends and Riot
Games are trademarks or registered trademarks of Riot Games, Inc.
