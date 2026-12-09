// A fake Dependency-Track for the dev profile. It answers the REST endpoints
// the app reads from the catalog, including pagination and search, so every
// data function runs exactly as it does against a real instance.

import {
  ADVISORIES,
  ARTIFACTS,
  LIBRARIES,
  type FakeArtifact,
  type FakeLibrary,
} from "@/lib/dt/fake/catalog";
import type {
  DtAffectedComponent,
  DtComponent,
  DtComponentMetrics,
  DtConciseProject,
  DtExternalReference,
  DtFinding,
  DtProjectDetail,
  DtVulnerability,
} from "@/lib/dt/types";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** Days between the imports of consecutive versions of an artifact. */
const RELEASE_INTERVAL_DAYS = 21;

type FakeVersion = {
  project: DtProjectDetail;
  components: DtComponent[];
  findings: DtFinding[];
};

/** Stable UUID-shaped id derived from `seed` (FNV-1a), so links survive restarts. */
export function fakeUuid(seed: string): string {
  let hex = "";
  for (let round = 0; round < 4; round++) {
    let hash = 0x811c9dc5;
    for (const char of `${seed}#${round}`) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 0x01000193);
    }
    hex += (hash >>> 0).toString(16).padStart(8, "0");
  }
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function purlOf(
  { type, group, name }: Pick<FakeLibrary, "type" | "group" | "name">,
  version: string,
): string {
  const namespace = group ? `${encodeURIComponent(group)}/` : "";
  return `pkg:${type}/${namespace}${encodeURIComponent(name)}@${encodeURIComponent(version)}`;
}

function references(
  website: string | undefined,
  vcs: string | undefined,
): DtExternalReference[] {
  return [
    ...(website ? [{ type: "website", url: website }] : []),
    ...(vcs ? [{ type: "vcs", url: vcs }] : []),
  ];
}

function emptyMetrics(): Required<
  Pick<
    DtComponentMetrics,
    "critical" | "high" | "medium" | "low" | "unassigned"
  >
> {
  return { critical: 0, high: 0, medium: 0, low: 0, unassigned: 0 };
}

function count(
  metrics: ReturnType<typeof emptyMetrics>,
  advisoryId: string,
): void {
  const severity = ADVISORIES[advisoryId].severity;
  const key = severity
    ? (severity.toLowerCase() as keyof typeof metrics)
    : "unassigned";
  metrics[key] += 1;
}

function toVersion(
  artifact: FakeArtifact,
  version: string,
  age: number,
  artifactIndex: number,
  now: number,
): FakeVersion {
  const uuid = fakeUuid(`${artifact.group ?? ""}:${artifact.name}:${version}`);
  // Older versions use older variants of their dependencies.
  const depth = age + (artifact.outdated ? 1 : 0);
  const projectMetrics = emptyMetrics();
  const findings: DtFinding[] = [];
  let vulnerableComponents = 0;

  const components = artifact.dependencies.map((key): DtComponent => {
    const library = LIBRARIES[key];
    const variant =
      library.variants[Math.min(depth, library.variants.length - 1)];
    const componentUuid = fakeUuid(`${uuid}/${key}`);
    const purl = purlOf(library, variant.version);
    const advisories = variant.advisories ?? [];
    const metrics = emptyMetrics();

    for (const advisoryId of advisories) {
      const advisory = ADVISORIES[advisoryId];
      const vulnerabilityUuid = fakeUuid(`advisory/${advisoryId}`);
      count(metrics, advisoryId);
      count(projectMetrics, advisoryId);
      findings.push({
        component: {
          uuid: componentUuid,
          name: library.name,
          group: library.group ?? null,
          version: variant.version,
          purl,
          latestVersion: library.latest,
        },
        vulnerability: {
          uuid: vulnerabilityUuid,
          vulnId: advisoryId,
          source: advisory.source,
          severity: advisory.severity ?? "UNASSIGNED",
          aliases: advisory.cve ? [{ cveId: advisory.cve }] : [],
        },
        matrix: `${uuid}:${componentUuid}:${vulnerabilityUuid}`,
      });
    }
    if (advisories.length > 0) vulnerableComponents += 1;

    const license = library.license;
    return {
      uuid: componentUuid,
      name: library.name,
      group: library.group ?? null,
      version: variant.version,
      purl,
      resolvedLicense:
        license && "spdx" in license
          ? { licenseId: license.spdx, name: license.spdx }
          : null,
      license: license && "name" in license ? license.name : null,
      licenseExpression:
        license && "expression" in license ? license.expression : null,
      repositoryMeta: { latestVersion: library.latest },
      externalReferences: references(undefined, library.vcs),
      metrics: {
        ...metrics,
        vulnerabilities: advisories.length,
      },
    };
  });

  return {
    project: {
      uuid,
      name: artifact.name,
      group: artifact.group ?? null,
      version,
      purl: purlOf(artifact, version),
      lastBomImport:
        now - (age * RELEASE_INTERVAL_DAYS + artifactIndex) * DAY - 3 * HOUR,
      lastVulnerabilityAnalysis: now - (artifactIndex + 1) * HOUR,
      externalReferences: references(artifact.website, artifact.vcs),
      metrics: {
        critical: projectMetrics.critical,
        high: projectMetrics.high,
        medium: projectMetrics.medium,
        low: projectMetrics.low,
        components: components.length,
        vulnerableComponents,
        vulnerabilities: findings.length,
      },
    },
    components,
    findings,
  };
}

let world: Map<string, FakeVersion> | undefined;

/** Every fake project version by UUID, built once; dates are relative to the first request. */
function getWorld(): Map<string, FakeVersion> {
  if (!world) {
    const now = Date.now();
    world = new Map(
      ARTIFACTS.flatMap((artifact, artifactIndex) =>
        artifact.versions.map((version, age) => {
          const fake = toVersion(artifact, version, age, artifactIndex, now);
          return [fake.project.uuid, fake] as const;
        }),
      ),
    );
  }
  return world;
}

function json(data: unknown, total?: number): Response {
  const headers = new Headers({ "Content-Type": "application/json" });
  if (total !== undefined) headers.set("X-Total-Count", String(total));
  return new Response(JSON.stringify(data), { headers });
}

function notFound(): Response {
  return new Response("Not found", { status: 404 });
}

/** Like Dependency-Track, pages only when both `pageNumber` and `pageSize` are sent. */
function paginated<T>(items: T[], query: URLSearchParams): Response {
  const pageNumber = Number(query.get("pageNumber"));
  const pageSize = Number(query.get("pageSize"));
  const page =
    pageNumber > 0 && pageSize > 0
      ? items.slice((pageNumber - 1) * pageSize, pageNumber * pageSize)
      : items;
  return json(page, items.length);
}

function conciseProjects(query: URLSearchParams): Response {
  const searchText = query.get("searchText")?.trim().toLowerCase();
  const includeMetrics = query.get("includeMetrics") === "true";
  const sortName = query.get("sortName");
  const direction = query.get("sortOrder") === "desc" ? -1 : 1;

  const projects = [...getWorld().values()]
    .map(({ project }): DtConciseProject => ({
      uuid: project.uuid,
      name: project.name,
      group: project.group,
      version: project.version,
      lastBomImport: project.lastBomImport,
      metrics: includeMetrics ? project.metrics : null,
    }))
    .filter(
      (project) =>
        !searchText ||
        project.name.toLowerCase().includes(searchText) ||
        Boolean(project.group?.toLowerCase().includes(searchText)),
    )
    .sort((a, b) =>
      sortName === "lastBomImport"
        ? direction * ((a.lastBomImport ?? 0) - (b.lastBomImport ?? 0))
        : direction * a.name.localeCompare(b.name),
    );
  return paginated(projects, query);
}

function advisory(source: string, vulnId: string): Response {
  const found = ADVISORIES[vulnId];
  if (!found || found.source !== source) return notFound();
  // Like Dependency-Track, each range names the package it applies to.
  const packages = Object.values(LIBRARIES)
    .filter((library) =>
      library.variants.some((variant) => variant.advisories?.includes(vulnId)),
    )
    .map((library) => purlOf(library, "").replace(/@$/, ""));
  const affectedComponents = packages.flatMap((identity) =>
    found.ranges.map((range): DtAffectedComponent => ({
      identityType: "PURL",
      identity,
      ...("version" in range
        ? { versionType: "EXACT", version: range.version }
        : {
            versionType: "RANGE",
            versionStartIncluding: range.startIncluding ?? null,
            versionEndExcluding: range.endExcluding ?? null,
          }),
    })),
  );
  return json({ affectedComponents } satisfies DtVulnerability);
}

function escapeXml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[char] as string,
  );
}

function sbom({ project, components }: FakeVersion, format: string): Response {
  if (format === "xml") {
    const element = (name: string, value: string | null | undefined) =>
      value ? `<${name}>${escapeXml(value)}</${name}>` : "";
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<bom xmlns="http://cyclonedx.org/schema/bom/1.6" serialNumber="urn:uuid:${project.uuid}" version="1">`,
      "<components>",
      ...components.map(
        (component) =>
          `<component type="library">${element("group", component.group)}${element("name", component.name)}${element("version", component.version)}${element("purl", component.purl)}</component>`,
      ),
      "</components>",
      "</bom>",
    ].join("\n");
    return new Response(xml, {
      headers: { "Content-Type": "application/vnd.cyclonedx+xml" },
    });
  }

  return new Response(
    JSON.stringify(
      {
        bomFormat: "CycloneDX",
        specVersion: "1.6",
        serialNumber: `urn:uuid:${project.uuid}`,
        version: 1,
        metadata: {
          component: {
            type: "library",
            group: project.group ?? undefined,
            name: project.name,
            version: project.version,
            purl: project.purl,
          },
        },
        components: components.map((component) => ({
          type: "library",
          "bom-ref": component.uuid,
          group: component.group ?? undefined,
          name: component.name,
          version: component.version,
          purl: component.purl,
          externalReferences: component.externalReferences,
        })),
      },
      null,
      2,
    ),
    { headers: { "Content-Type": "application/vnd.cyclonedx+json" } },
  );
}

/** Answers a Dependency-Track API request, e.g. `/api/v1/project`, from the catalog. */
export function fakeDtResponse(url: URL): Response {
  const path = url.pathname.replace(/^\/api/, "");
  const query = url.searchParams;
  const versionOf = (uuid: string) => getWorld().get(decodeURIComponent(uuid));
  let match: RegExpMatchArray | null;

  if (path === "/v1/project") {
    return paginated(
      [...getWorld().values()].map(({ project }) => project),
      query,
    );
  }
  if (path === "/v1/project/concise") return conciseProjects(query);
  if ((match = path.match(/^\/v1\/project\/([^/]+)$/))) {
    const found = versionOf(match[1]);
    return found ? json(found.project) : notFound();
  }
  if ((match = path.match(/^\/v1\/finding\/project\/([^/]+)$/))) {
    const found = versionOf(match[1]);
    return found ? json(found.findings) : notFound();
  }
  if ((match = path.match(/^\/v1\/component\/project\/([^/]+)$/))) {
    const found = versionOf(match[1]);
    return found ? paginated(found.components, query) : notFound();
  }
  if (
    (match = path.match(
      /^\/v1\/vulnerability\/source\/([^/]+)\/vuln\/([^/]+)$/,
    ))
  ) {
    return advisory(decodeURIComponent(match[1]), decodeURIComponent(match[2]));
  }
  if ((match = path.match(/^\/v1\/bom\/cyclonedx\/project\/([^/]+)$/))) {
    const found = versionOf(match[1]);
    return found ? sbom(found, query.get("format") ?? "json") : notFound();
  }
  return notFound();
}
