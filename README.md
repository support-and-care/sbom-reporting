# sbom-reporting

Reporting frontend for SBOM data managed in [Dependency-Track](https://dependencytrack.org/).

## Prerequisites

- Node.js — version pinned in [`.nvmrc`](.nvmrc) (`nvm use`)
- pnpm — version pinned via `packageManager` in [`package.json`](package.json) (`corepack enable`)
- Docker (optional, for building the container image)

## Development

```bash
pnpm install
cp .env.example .env.local   # set DT_API_KEY
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

No Dependency-Track instance at hand? `pnpm dev:fake` starts the dev profile, which serves fake data from [`src/lib/dt/fake/catalog.ts`](src/lib/dt/fake/catalog.ts) and needs no configuration. The advisory ids are real, but their severities and ranges are simplified.

| Variable      | Description                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| `DT_API_URL`  | Dependency-Track API server                                                                               |
| `DT_API_KEY`  | API key with the `VIEW_PORTFOLIO` permission (read on the server only)                                    |
| `APP_PROFILE` | `dev` serves fake data instead (ignored in production builds); `preview` does so in production builds too |

| Command          | Description                        |
| ---------------- | ---------------------------------- |
| `pnpm dev`       | Start the development server       |
| `pnpm dev:fake`  | Start it with fake data            |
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

Preview deployments without Dependency-Track credentials can serve the fake data with `-e APP_PROFILE=preview`. Set it only in the preview environment (in Coolify: the _Preview Deployments_ environment variables), never in production.

## License

[Apache License 2.0](LICENSE)
