# CineWave Portal

> The web app of the CineWave demo cinema. Pick a movie, choose seats on a map, pay with a test payment and get a ticket, or let CineAgent do it with you. Staff get a dashboard of their own.

[![CI](https://github.com/dileepadev/cinewave-demo-portal/actions/workflows/ci.yml/badge.svg)](https://github.com/dileepadev/cinewave-demo-portal/actions/workflows/ci.yml)
[![CodeQL](https://github.com/dileepadev/cinewave-demo-portal/actions/workflows/codeql.yml/badge.svg)](https://github.com/dileepadev/cinewave-demo-portal/actions/workflows/codeql.yml)

**Demo project.** The cinema and its movies are made up, and payments run in test mode only.

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · AI SDK 7 · Playwright

| | |
| --- | --- |
| ![The home page with the movie Orbit Nine](docs/images/home.webp) | ![A seat map with two chosen seats](docs/images/seats.webp) |
| ![CineAgent asking to confirm a seat hold, in dark mode](docs/images/chat.webp) | ![The staff overview with sales by day](docs/images/admin.webp) |

## The four repositories

| Repository | What it does |
| --- | --- |
| [cinewave-demo-core-api](https://github.com/dileepadev/cinewave-demo-core-api) | Accounts, catalog, bookings, payments, admin |
| [cinewave-demo-agent-api](https://github.com/dileepadev/cinewave-demo-agent-api) | CineAgent, the assistant that finds movies and holds seats |
| **cinewave-demo-portal** (this one) | The web app for customers and staff |
| [cinewave-demo-agent-cli](https://github.com/dileepadev/cinewave-demo-agent-cli) | CineAgent in the terminal |

## Features

- **Booking.** A seat map that works with a keyboard, a 10-minute hold with a countdown, test payments, and tickets with a QR code.
- **CineAgent.** A chat on every page. It shows a card and waits for **Confirm** before it holds or cancels anything.
- **Staff area.** Sales, bookings, movies with posters, halls and showtimes. The demo staff account can look but not change.
- **Private by design.** The browser only talks to this portal. Tokens stay in cookies that scripts can't read, and a strict content security policy guards every page.
- **For everyone.** Light and dark, phone to desktop, and checked with axe on every page in CI.

## Quickstart

To run all of CineWave with Docker, follow the [core API's quickstart](https://github.com/dileepadev/cinewave-demo-core-api#quickstart), and open <http://localhost:3000>.

To work on the portal, you need Node.js 24 or newer. Start everything with Docker, then swap the portal for your own:

```bash
docker compose --file ../cinewave-demo-core-api/compose.yaml stop portal
cp .env.example .env.local
npm ci
npm run dev
```

## Configuration

| Variable | What it is |
| --- | --- |
| `PORTAL_URL` | Where the portal is served. With `https://`, cookies are secure and HSTS is on |
| `CORE_API_URL`, `AGENT_API_URL` | The two APIs, as this server reaches them |
| `PROXY_SECRET` | The same value as in the core API, so its limits count visitors and not the portal |

All of them stay on the server.

## Development

| Command | What it does |
| --- | --- |
| `npm run lint`, `npm run types` | ESLint, Prettier and TypeScript |
| `npm test` | Unit and component tests |
| `npm run e2e` | Playwright, against a running CineWave. The first time, run `npx playwright install chromium` |
| `npm run api:types` | Writes the API's types from `openapi.json` |

When the core API changes, run `uv run cinewave-core openapi > ../cinewave-demo-portal/openapi.json` in its folder, then `npm run api:types`, and set its commit in [ci.yml](.github/workflows/ci.yml). CI fails if they don't match.

## Documentation

- [Architecture](docs/architecture.md): how a request travels, the session, and the security headers

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
