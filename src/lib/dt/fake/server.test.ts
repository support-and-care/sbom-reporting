import { describe, expect, it } from "vitest";
import { usesFakeData } from "@/lib/dt/profile";
import type {
  DtComponent,
  DtConciseProject,
  DtFinding,
  DtProject,
  DtVulnerability,
} from "@/lib/dt/types";
import { ADVISORIES, ARTIFACTS, LIBRARIES } from "./catalog";
import { fakeDtResponse, fakeUuid } from "./server";

async function get<T>(path: string) {
  const response = fakeDtResponse(new URL(`http://fake/api${path}`));
  return {
    status: response.status,
    total: response.headers.get("X-Total-Count"),
    data: (response.ok ? await response.json() : undefined) as T,
  };
}

const versionCount = ARTIFACTS.reduce(
  (sum, artifact) => sum + artifact.versions.length,
  0,
);

describe("usesFakeData", () => {
  it("is on only in development without a Dependency-Track URL", () => {
    expect(usesFakeData({ NODE_ENV: "development" })).toBe(true);
    expect(usesFakeData({ NODE_ENV: "development", DT_API_URL: " " })).toBe(
      true,
    );
    expect(
      usesFakeData({ NODE_ENV: "development", DT_API_URL: "https://dt" }),
    ).toBe(false);
    expect(usesFakeData({ NODE_ENV: "production" })).toBe(false);
    expect(usesFakeData({ NODE_ENV: "test" })).toBe(false);
  });

  it("is on in any build when DT_API_URL is fake", () => {
    for (const NODE_ENV of ["development", "production", "test"]) {
      expect(usesFakeData({ NODE_ENV, DT_API_URL: "fake" })).toBe(true);
    }
    expect(usesFakeData({ NODE_ENV: "production", DT_API_URL: "fake/" })).toBe(
      false,
    );
  });
});

/** Compares versions part by part, numerically where both parts are numbers. */
function compareVersions(a: string, b: string): number {
  const left = a.split(/[.-]/);
  const right = b.split(/[.-]/);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const [x = "0", y = "0"] = [left[i], right[i]];
    const diff =
      /^\d+$/.test(x) && /^\d+$/.test(y)
        ? Number(x) - Number(y)
        : x.localeCompare(y);
    if (diff !== 0) return Math.sign(diff);
  }
  return 0;
}

describe("catalog", () => {
  it("only lists advisories for versions their ranges affect", () => {
    for (const library of Object.values(LIBRARIES)) {
      for (const { version, advisories = [] } of library.variants) {
        for (const id of advisories) {
          const { ranges } = ADVISORIES[id];
          const affected =
            ranges.length === 0 ||
            ranges.some((range) =>
              "version" in range
                ? range.version === version
                : (!range.startIncluding ||
                    compareVersions(version, range.startIncluding) >= 0) &&
                  (!range.endExcluding ||
                    compareVersions(version, range.endExcluding) < 0),
            );
          expect(affected, `${library.name}@${version} / ${id}`).toBe(true);
        }
      }
    }
  });
});

describe("fakeUuid", () => {
  it("is stable, UUID-shaped and does not repeat itself", () => {
    const uuid = fakeUuid("org.apache.maven.scm:maven-scm:2.1.0");
    expect(uuid).toBe(fakeUuid("org.apache.maven.scm:maven-scm:2.1.0"));
    expect(uuid).toMatch(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
    const hex = uuid.replaceAll("-", "");
    expect(hex.slice(0, 8)).not.toBe(hex.slice(8, 16));
  });
});

describe("fake Dependency-Track", () => {
  it("lists every version, paged like Dependency-Track", async () => {
    const all = await get<DtProject[]>("/v1/project");
    expect(all.data).toHaveLength(versionCount);
    expect(all.total).toBe(String(versionCount));

    const page = await get<DtProject[]>("/v1/project?pageNumber=2&pageSize=5");
    expect(page.data.map((p) => p.uuid)).toEqual(
      all.data.slice(5, 10).map((p) => p.uuid),
    );
  });

  it("searches and sorts concise projects", async () => {
    const { data } = await get<DtConciseProject[]>(
      "/v1/project/concise?searchText=HIERO&sortName=name&sortOrder=asc",
    );
    expect(new Set(data.map((p) => p.name))).toEqual(
      new Set([
        "hiero-block-node",
        "hiero-did-sdk-python",
        "hiero-enterprise-spring",
        "hiero-mirror-node",
        "hiero-sdk-java",
        "hiero-sdk-js",
        "hiero-sdk-python",
      ]),
    );
    expect(data.every((p) => p.metrics === null)).toBe(true);

    const latest = await get<DtConciseProject[]>(
      "/v1/project/concise?sortName=lastBomImport&sortOrder=desc&pageNumber=1&pageSize=1",
    );
    const imports = (await get<DtProject[]>("/v1/project")).data.map(
      (p) => p.lastBomImport ?? 0,
    );
    expect(latest.data[0].lastBomImport).toBe(Math.max(...imports));
  });

  it("keeps findings, component metrics and project metrics consistent", async () => {
    for (const { uuid, metrics } of (await get<DtProject[]>("/v1/project"))
      .data) {
      const findings = (await get<DtFinding[]>(`/v1/finding/project/${uuid}`))
        .data;
      const components = (
        await get<DtComponent[]>(`/v1/component/project/${uuid}`)
      ).data;
      expect(metrics?.vulnerabilities).toBe(findings.length);
      expect(metrics?.components).toBe(components.length);
      expect(
        components.reduce(
          (sum, c) => sum + (c.metrics?.vulnerabilities ?? 0),
          0,
        ),
      ).toBe(findings.length);
    }
  });

  it("covers every severity and links to advisories", async () => {
    const severities = new Set<string>();
    for (const { uuid } of (await get<DtProject[]>("/v1/project")).data) {
      for (const finding of (
        await get<DtFinding[]>(`/v1/finding/project/${uuid}`)
      ).data) {
        severities.add(finding.vulnerability.severity ?? "");
      }
    }
    expect(severities).toEqual(
      new Set(["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNASSIGNED"]),
    );

    const advisory = await get<DtVulnerability>(
      "/v1/vulnerability/source/GITHUB/vuln/GHSA-jfh8-vjxc-r2mr",
    );
    expect(advisory.data.affectedComponents?.[0]).toMatchObject({
      identityType: "PURL",
      identity: "pkg:maven/org.apache.logging.log4j/log4j-core",
      versionType: "RANGE",
      versionEndExcluding: "2.15.0",
    });
    expect(
      (await get("/v1/vulnerability/source/NVD/vuln/GHSA-jfh8-vjxc-r2mr"))
        .status,
    ).toBe(404);
  });

  it("exports SBOMs and rejects unknown projects", async () => {
    const [{ uuid }] = (await get<DtProject[]>("/v1/project")).data;
    const json = fakeDtResponse(
      new URL(`http://fake/api/v1/bom/cyclonedx/project/${uuid}?format=json`),
    );
    expect((await json.json()).bomFormat).toBe("CycloneDX");
    const xml = fakeDtResponse(
      new URL(`http://fake/api/v1/bom/cyclonedx/project/${uuid}?format=xml`),
    );
    expect(await xml.text()).toContain("<bom ");
    expect((await get(`/v1/project/${fakeUuid("nope")}`)).status).toBe(404);
  });
});
