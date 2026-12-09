# sbom-reporting

Reporting frontend for SBOM data managed in [Dependency-Track](https://dependencytrack.org/).

## Prerequisites

- Node.js — version pinned in [`.nvmrc`](.nvmrc) (`nvm use`)
- pnpm — version pinned via `packageManager` in [`package.json`](package.json) (`corepack enable`)
- Docker (optional, for building the container image)

## Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

`pnpm dev` (`NODE_ENV=development`) always serves fake data from [`src/lib/dt/fake/catalog.ts`](src/lib/dt/fake/catalog.ts) and ignores `DT_API_URL` and `DT_API_KEY`; production builds (`pnpm start`, the container) always use the real API, configured through `.env.local` (copy [`.env.example`](.env.example)) or the environment. The advisory ids are real, but their severities and ranges are simplified.

| Variable     | Description                                                            |
| ------------ | ---------------------------------------------------------------------- |
| `DT_API_URL` | Dependency-Track API server                                            |
| `DT_API_KEY` | API key with the `VIEW_PORTFOLIO` permission (read on the server only) |

Both variables are mandatory in production: a production server refuses to start and names the missing or invalid ones. `pnpm dev` (fake data) and `pnpm build` do not need them.

| Command          | Description                        |
| ---------------- | ---------------------------------- |
| `pnpm dev`       | Start the development server       |
| `pnpm build`     | Create a production build          |
| `pnpm start`     | Start the production server        |
| `pnpm lint`      | Run ESLint                         |
| `pnpm typecheck` | Generate route types and run `tsc` |
| `pnpm test`      | Run the unit tests (Vitest)        |

## Container

The app uses Next.js [standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output) and is packaged by the multi-stage [`Dockerfile`](Dockerfile).

```bash
docker build -t sbom-reporting .
docker run --rm -p 3000:3000 -e DT_API_URL=... -e DT_API_KEY=... sbom-reporting
```

The container listens on port `3000` and exposes a health endpoint at `/api/health`.

## License

[Apache License 2.0](LICENSE)
