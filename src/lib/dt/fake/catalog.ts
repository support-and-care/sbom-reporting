// Hand-written data behind the fake Dependency-Track of the dev profile. It
// is compact but covers what the pages show: tracked and untracked artifacts
// with several versions, every severity, each fix status, declared and
// missing licences, and dependencies that are themselves tracked artifacts.
// Advisory ids are real, but their ranges and severities are simplified.

import type { DtSeverity } from "@/lib/dt/types";

export type FakeAdvisory = {
  source: "GITHUB" | "NVD" | "OSV";
  cve?: string;
  /** `undefined` for an advisory that is not rated yet. */
  severity?: Exclude<DtSeverity, "INFO">;
  /** Affected ranges; empty when no fix is known. */
  ranges: (
    | { version: string }
    | {
        startIncluding?: string;
        endExcluding?: string;
      }
  )[];
};

export const ADVISORIES: Record<string, FakeAdvisory> = {
  "GHSA-jfh8-vjxc-r2mr": {
    source: "GITHUB",
    cve: "CVE-2021-44228",
    severity: "CRITICAL",
    ranges: [{ startIncluding: "2.0", endExcluding: "2.15.0" }],
  },
  "GHSA-7rjr-3q55-vv33": {
    source: "GITHUB",
    cve: "CVE-2021-45046",
    severity: "CRITICAL",
    ranges: [
      { startIncluding: "2.0", endExcluding: "2.12.2" },
      { startIncluding: "2.13.0", endExcluding: "2.16.0" },
    ],
  },
  "GHSA-599f-7c49-w659": {
    source: "GITHUB",
    cve: "CVE-2022-42889",
    severity: "CRITICAL",
    ranges: [{ startIncluding: "1.5", endExcluding: "1.10.0" }],
  },
  "GHSA-2f88-5hg8-9x2x": {
    source: "GITHUB",
    cve: "CVE-2021-26291",
    severity: "CRITICAL",
    ranges: [{ endExcluding: "3.8.1" }],
  },
  "GHSA-rhgr-952r-6p8q": {
    source: "GITHUB",
    cve: "CVE-2022-29599",
    severity: "CRITICAL",
    ranges: [{ endExcluding: "3.3.3" }],
  },
  "GHSA-xvch-5gv4-984h": {
    source: "GITHUB",
    cve: "CVE-2021-44906",
    severity: "CRITICAL",
    ranges: [
      { endExcluding: "0.2.4" },
      { startIncluding: "1.0.0", endExcluding: "1.2.6" },
    ],
  },
  "GHSA-36p3-wjmg-h94x": {
    source: "GITHUB",
    cve: "CVE-2022-22965",
    severity: "CRITICAL",
    ranges: [
      { endExcluding: "5.2.20" },
      { startIncluding: "5.3.0", endExcluding: "5.3.18" },
    ],
  },
  "GHSA-h376-j262-vhq6": {
    source: "GITHUB",
    cve: "CVE-2021-42392",
    severity: "CRITICAL",
    ranges: [{ startIncluding: "1.1.100", endExcluding: "2.0.206" }],
  },
  "GHSA-8q59-q68h-6hv4": {
    source: "GITHUB",
    cve: "CVE-2020-14343",
    severity: "CRITICAL",
    ranges: [{ endExcluding: "5.4" }],
  },
  "GHSA-p6xc-xr62-6r2g": {
    source: "GITHUB",
    cve: "CVE-2021-45105",
    severity: "HIGH",
    ranges: [{ startIncluding: "2.0", endExcluding: "2.17.0" }],
  },
  "GHSA-jjjh-jjxp-wpff": {
    source: "GITHUB",
    cve: "CVE-2022-42003",
    severity: "HIGH",
    ranges: [
      { endExcluding: "2.12.7.1" },
      { startIncluding: "2.13.0", endExcluding: "2.13.4.2" },
    ],
  },
  "GHSA-rgv9-q543-rqg4": {
    source: "GITHUB",
    cve: "CVE-2022-42004",
    severity: "HIGH",
    ranges: [
      { endExcluding: "2.12.7.1" },
      { startIncluding: "2.13.0", endExcluding: "2.13.4" },
    ],
  },
  "GHSA-xpw8-rcwv-8f8p": {
    source: "GITHUB",
    cve: "CVE-2023-44487",
    severity: "HIGH",
    ranges: [{ endExcluding: "4.1.100.Final" }],
  },
  "GHSA-vmq6-5m68-f53m": {
    source: "GITHUB",
    cve: "CVE-2023-6378",
    severity: "HIGH",
    ranges: [
      { endExcluding: "1.3.12" },
      { startIncluding: "1.4.0", endExcluding: "1.4.12" },
    ],
  },
  "GHSA-c2qf-rxjj-qqgw": {
    source: "GITHUB",
    cve: "CVE-2022-25883",
    severity: "HIGH",
    ranges: [{ startIncluding: "7.0.0", endExcluding: "7.5.2" }],
  },
  "GHSA-35jh-r3h4-6jhm": {
    source: "GITHUB",
    cve: "CVE-2021-23337",
    severity: "HIGH",
    ranges: [{ endExcluding: "4.17.21" }],
  },
  "GHSA-v845-jxx5-vc9f": {
    source: "GITHUB",
    cve: "CVE-2023-43804",
    severity: "HIGH",
    ranges: [
      { endExcluding: "1.26.17" },
      { startIncluding: "2.0.0", endExcluding: "2.0.6" },
    ],
  },
  "GHSA-57j2-w4cx-62h2": {
    source: "GITHUB",
    cve: "CVE-2020-36518",
    severity: "HIGH",
    ranges: [
      { endExcluding: "2.12.6.1" },
      { startIncluding: "2.13.0", endExcluding: "2.13.2.1" },
    ],
  },
  "GHSA-mjmj-j48q-9wg2": {
    source: "GITHUB",
    cve: "CVE-2022-1471",
    severity: "HIGH",
    ranges: [{ endExcluding: "2.0" }],
  },
  "GHSA-3mc7-4q67-w48m": {
    source: "GITHUB",
    cve: "CVE-2022-25857",
    severity: "HIGH",
    ranges: [{ endExcluding: "1.31" }],
  },
  "GHSA-7g45-4rm6-3mm3": {
    source: "GITHUB",
    cve: "CVE-2023-2976",
    severity: "MEDIUM",
    ranges: [{ endExcluding: "32.0.0" }],
  },
  "GHSA-8489-44mv-ggj8": {
    source: "GITHUB",
    cve: "CVE-2021-44832",
    severity: "MEDIUM",
    ranges: [{ startIncluding: "2.0", endExcluding: "2.17.1" }],
  },
  "GHSA-78wr-2p64-hpwj": {
    source: "GITHUB",
    cve: "CVE-2024-47554",
    severity: "MEDIUM",
    ranges: [{ startIncluding: "2.0", endExcluding: "2.14.0" }],
  },
  "GHSA-gwrp-pvrq-jmwv": {
    source: "GITHUB",
    cve: "CVE-2021-29425",
    severity: "MEDIUM",
    ranges: [{ endExcluding: "2.7" }],
  },
  "GHSA-9wx4-h78v-vm56": {
    source: "GITHUB",
    cve: "CVE-2024-35195",
    severity: "MEDIUM",
    ranges: [{ endExcluding: "2.32.0" }],
  },
  "GHSA-wf5p-g6vw-rhxx": {
    source: "GITHUB",
    cve: "CVE-2023-45857",
    severity: "MEDIUM",
    ranges: [{ startIncluding: "0.8.1", endExcluding: "1.6.0" }],
  },
  "GHSA-5mg8-w23w-74h3": {
    source: "GITHUB",
    cve: "CVE-2020-8908",
    severity: "LOW",
    ranges: [{ endExcluding: "32.0.0" }],
  },
  // An exact version: the fix is the latest release ("Fix available").
  "GHSA-hr8g-6v94-x4m9": {
    source: "GITHUB",
    cve: "CVE-2023-33201",
    severity: "MEDIUM",
    ranges: [{ version: "1.70" }],
  },
  // Disputed, without a fixed version ("No fix listed").
  "CVE-2023-35116": { source: "NVD", severity: "MEDIUM", ranges: [] },
  // Not rated yet ("Unassigned").
  "PYSEC-2023-74": {
    source: "OSV",
    cve: "CVE-2023-32681",
    ranges: [{ endExcluding: "2.31.0" }],
  },
};

export type FakeLibrary = {
  type: "maven" | "pypi" | "npm";
  group?: string;
  name: string;
  latest: string;
  /** How the licence is declared, to cover each way the app reads it. */
  license?: { spdx: string } | { name: string } | { expression: string };
  vcs?: string;
  /** Versions in use, newest first, each with its advisories. */
  variants: { version: string; advisories?: string[] }[];
};

const apache = { spdx: "Apache-2.0" } as const;

export const LIBRARIES: Record<string, FakeLibrary> = {
  "log4j-core": {
    type: "maven",
    group: "org.apache.logging.log4j",
    name: "log4j-core",
    latest: "2.24.3",
    license: apache,
    vcs: "https://github.com/apache/logging-log4j2",
    variants: [
      { version: "2.24.3" },
      { version: "2.17.1" },
      {
        version: "2.16.0",
        advisories: ["GHSA-p6xc-xr62-6r2g", "GHSA-8489-44mv-ggj8"],
      },
      {
        version: "2.14.1",
        advisories: [
          "GHSA-jfh8-vjxc-r2mr",
          "GHSA-7rjr-3q55-vv33",
          "GHSA-p6xc-xr62-6r2g",
          "GHSA-8489-44mv-ggj8",
        ],
      },
    ],
  },
  "commons-text": {
    type: "maven",
    group: "org.apache.commons",
    name: "commons-text",
    latest: "1.13.0",
    license: apache,
    vcs: "https://github.com/apache/commons-text",
    variants: [
      { version: "1.13.0" },
      { version: "1.9", advisories: ["GHSA-599f-7c49-w659"] },
    ],
  },
  guava: {
    type: "maven",
    group: "com.google.guava",
    name: "guava",
    latest: "33.4.0-jre",
    license: apache,
    // Module URL as Maven derives it; the app cuts it back to the repository.
    vcs: "https://github.com/google/guava/guava",
    variants: [
      { version: "33.4.0-jre" },
      {
        version: "31.1-jre",
        advisories: ["GHSA-7g45-4rm6-3mm3", "GHSA-5mg8-w23w-74h3"],
      },
    ],
  },
  "jackson-databind": {
    type: "maven",
    group: "com.fasterxml.jackson.core",
    name: "jackson-databind",
    latest: "2.18.2",
    license: apache,
    vcs: "https://github.com/FasterXML/jackson-databind",
    variants: [
      { version: "2.18.2", advisories: ["CVE-2023-35116"] },
      {
        version: "2.13.1",
        advisories: [
          "GHSA-57j2-w4cx-62h2",
          "GHSA-jjjh-jjxp-wpff",
          "GHSA-rgv9-q543-rqg4",
          "CVE-2023-35116",
        ],
      },
    ],
  },
  snakeyaml: {
    type: "maven",
    group: "org.yaml",
    name: "snakeyaml",
    latest: "2.3",
    license: apache,
    vcs: "https://bitbucket.org/snakeyaml/snakeyaml",
    variants: [
      { version: "2.3" },
      {
        version: "1.30",
        advisories: ["GHSA-mjmj-j48q-9wg2", "GHSA-3mc7-4q67-w48m"],
      },
    ],
  },
  bcprov: {
    type: "maven",
    group: "org.bouncycastle",
    name: "bcprov-jdk18on",
    latest: "1.79",
    license: { name: "Bouncy Castle Licence" },
    vcs: "https://github.com/bcgit/bc-java",
    variants: [
      { version: "1.79" },
      { version: "1.70", advisories: ["GHSA-hr8g-6v94-x4m9"] },
    ],
  },
  "plexus-utils": {
    type: "maven",
    group: "org.codehaus.plexus",
    name: "plexus-utils",
    latest: "4.0.2",
    license: apache,
    vcs: "https://github.com/codehaus-plexus/plexus-utils",
    variants: [{ version: "4.0.2" }, { version: "3.5.1" }],
  },
  "plexus-classworlds": {
    type: "maven",
    group: "org.codehaus.plexus",
    name: "plexus-classworlds",
    latest: "2.8.0",
    license: apache,
    vcs: "https://github.com/codehaus-plexus/plexus-classworlds",
    variants: [{ version: "2.8.0" }, { version: "2.6.0" }],
  },
  "commons-io": {
    type: "maven",
    group: "commons-io",
    name: "commons-io",
    latest: "2.18.0",
    license: apache,
    vcs: "https://github.com/apache/commons-io",
    variants: [
      { version: "2.18.0" },
      { version: "2.11.0", advisories: ["GHSA-78wr-2p64-hpwj"] },
      {
        version: "2.6",
        advisories: ["GHSA-gwrp-pvrq-jmwv", "GHSA-78wr-2p64-hpwj"],
      },
    ],
  },
  "slf4j-api": {
    type: "maven",
    group: "org.slf4j",
    name: "slf4j-api",
    latest: "2.0.16",
    license: { spdx: "MIT" },
    vcs: "https://github.com/qos-ch/slf4j",
    variants: [{ version: "2.0.16" }, { version: "1.7.36" }],
  },
  // No licence, no repository and no newer release.
  "javax.inject": {
    type: "maven",
    group: "javax.inject",
    name: "javax.inject",
    latest: "1",
    variants: [{ version: "1" }],
  },
  // Tracked artifacts, so their rows link to their artifact pages.
  "maven-core": {
    type: "maven",
    group: "org.apache.maven",
    name: "maven-core",
    latest: "3.9.9",
    license: apache,
    vcs: "https://github.com/apache/maven",
    variants: [
      { version: "3.9.9" },
      { version: "3.6.3", advisories: ["GHSA-2f88-5hg8-9x2x"] },
    ],
  },
  "maven-shared-utils": {
    type: "maven",
    group: "org.apache.maven.shared",
    name: "maven-shared-utils",
    latest: "3.4.2",
    license: apache,
    vcs: "https://github.com/apache/maven-shared-utils",
    variants: [
      { version: "3.4.2" },
      { version: "3.2.1", advisories: ["GHSA-rhgr-952r-6p8q"] },
    ],
  },
  requests: {
    type: "pypi",
    name: "requests",
    latest: "2.32.3",
    license: apache,
    vcs: "https://github.com/psf/requests",
    variants: [
      { version: "2.32.3" },
      {
        version: "2.28.2",
        advisories: ["PYSEC-2023-74", "GHSA-9wx4-h78v-vm56"],
      },
    ],
  },
  grpcio: {
    type: "pypi",
    name: "grpcio",
    latest: "1.68.1",
    license: apache,
    vcs: "https://github.com/grpc/grpc",
    variants: [{ version: "1.68.1" }, { version: "1.62.0" }],
  },
  protobuf: {
    type: "pypi",
    name: "protobuf",
    latest: "5.29.1",
    license: { expression: "BSD-3-Clause" },
    vcs: "https://github.com/protocolbuffers/protobuf",
    variants: [{ version: "5.29.1" }, { version: "4.25.3" }],
  },
  urllib3: {
    type: "pypi",
    name: "urllib3",
    latest: "2.2.3",
    license: { spdx: "MIT" },
    vcs: "https://github.com/urllib3/urllib3",
    variants: [
      { version: "2.2.3" },
      { version: "1.26.15", advisories: ["GHSA-v845-jxx5-vc9f"] },
    ],
  },
  pyyaml: {
    type: "pypi",
    name: "PyYAML",
    latest: "6.0.2",
    license: { spdx: "MIT" },
    vcs: "https://github.com/yaml/pyyaml",
    variants: [
      { version: "6.0.2" },
      { version: "5.3.1", advisories: ["GHSA-8q59-q68h-6hv4"] },
    ],
  },
  "netty-codec-http2": {
    type: "maven",
    group: "io.netty",
    name: "netty-codec-http2",
    latest: "4.1.115.Final",
    license: apache,
    vcs: "https://github.com/netty/netty",
    variants: [
      { version: "4.1.115.Final" },
      { version: "4.1.94.Final", advisories: ["GHSA-xpw8-rcwv-8f8p"] },
    ],
  },
  "spring-beans": {
    type: "maven",
    group: "org.springframework",
    name: "spring-beans",
    latest: "6.2.1",
    license: apache,
    vcs: "https://github.com/spring-projects/spring-framework",
    variants: [
      { version: "6.2.1" },
      { version: "5.3.39" },
      { version: "5.3.16", advisories: ["GHSA-36p3-wjmg-h94x"] },
    ],
  },
  "logback-classic": {
    type: "maven",
    group: "ch.qos.logback",
    name: "logback-classic",
    latest: "1.5.12",
    license: { expression: "EPL-1.0 OR LGPL-2.1-only" },
    vcs: "https://github.com/qos-ch/logback",
    variants: [
      { version: "1.5.12" },
      { version: "1.4.11", advisories: ["GHSA-vmq6-5m68-f53m"] },
      { version: "1.2.11", advisories: ["GHSA-vmq6-5m68-f53m"] },
    ],
  },
  h2: {
    type: "maven",
    group: "com.h2database",
    name: "h2",
    latest: "2.3.232",
    license: { expression: "MPL-2.0 OR EPL-1.0" },
    vcs: "https://github.com/h2database/h2database",
    variants: [
      { version: "2.3.232" },
      { version: "1.4.200", advisories: ["GHSA-h376-j262-vhq6"] },
    ],
  },
  axios: {
    type: "npm",
    name: "axios",
    latest: "1.7.9",
    license: { spdx: "MIT" },
    vcs: "https://github.com/axios/axios",
    variants: [
      { version: "1.7.9" },
      { version: "1.5.1", advisories: ["GHSA-wf5p-g6vw-rhxx"] },
    ],
  },
  lodash: {
    type: "npm",
    name: "lodash",
    latest: "4.17.21",
    license: { spdx: "MIT" },
    vcs: "https://github.com/lodash/lodash",
    variants: [
      { version: "4.17.21" },
      { version: "4.17.20", advisories: ["GHSA-35jh-r3h4-6jhm"] },
    ],
  },
  minimist: {
    type: "npm",
    name: "minimist",
    latest: "1.2.8",
    license: { spdx: "MIT" },
    vcs: "https://github.com/minimistjs/minimist",
    variants: [
      { version: "1.2.8" },
      { version: "1.2.5", advisories: ["GHSA-xvch-5gv4-984h"] },
    ],
  },
  commander: {
    type: "npm",
    name: "commander",
    latest: "12.1.0",
    license: { spdx: "MIT" },
    vcs: "https://github.com/tj/commander.js",
    variants: [{ version: "12.1.0" }],
  },
  semver: {
    type: "npm",
    name: "semver",
    latest: "7.6.3",
    license: { spdx: "ISC" },
    vcs: "https://github.com/npm/node-semver",
    variants: [
      { version: "7.6.3" },
      { version: "7.5.1", advisories: ["GHSA-c2qf-rxjj-qqgw"] },
    ],
  },
};

export type FakeArtifact = {
  type: "maven" | "pypi" | "npm";
  group?: string;
  name: string;
  /** Newest first; older versions use older, more vulnerable dependencies. */
  versions: string[];
  dependencies: (keyof typeof LIBRARIES)[];
  /** Makes even the newest version use outdated dependencies. */
  outdated?: boolean;
  website?: string;
  vcs?: string;
};

export const ARTIFACTS: FakeArtifact[] = [
  {
    type: "maven",
    group: "org.apache.maven",
    name: "maven-core",
    versions: ["4.0.0-SNAPSHOT", "3.9.9", "3.9.6", "3.8.1"],
    dependencies: [
      "guava",
      "plexus-utils",
      "plexus-classworlds",
      "slf4j-api",
      "javax.inject",
      "commons-io",
      "maven-shared-utils",
    ],
    website: "https://maven.apache.org/",
    vcs: "https://github.com/apache/maven",
  },
  {
    type: "maven",
    group: "org.apache.maven.plugins",
    name: "maven-acr-plugin",
    versions: ["3.2.0", "3.1.0"],
    outdated: true,
    dependencies: [
      "maven-core",
      "maven-shared-utils",
      "plexus-utils",
      "commons-io",
      "commons-text",
      "guava",
      "log4j-core",
      "snakeyaml",
    ],
    website: "https://maven.apache.org/plugins/maven-acr-plugin/",
    vcs: "https://github.com/apache/maven-acr-plugin",
  },
  {
    type: "maven",
    group: "org.apache.maven.scm",
    name: "maven-scm",
    versions: ["2.2.1", "2.1.0", "2.0.0"],
    dependencies: [
      "plexus-utils",
      "commons-io",
      "commons-text",
      "jackson-databind",
      "bcprov",
      "slf4j-api",
    ],
    website: "https://maven.apache.org/scm/",
    vcs: "https://github.com/apache/maven-scm",
  },
  {
    type: "maven",
    group: "org.apache.maven.resolver",
    name: "maven-resolver",
    versions: ["2.0.5", "1.9.22"],
    dependencies: ["slf4j-api", "commons-io", "javax.inject"],
    website: "https://maven.apache.org/resolver/",
    vcs: "https://github.com/apache/maven-resolver",
  },
  {
    type: "maven",
    group: "org.apache.maven.plugins",
    name: "maven-compiler-plugin",
    versions: ["3.13.0", "3.12.1", "3.11.0", "3.10.1"],
    dependencies: [
      "maven-core",
      "maven-shared-utils",
      "plexus-utils",
      "commons-io",
      "slf4j-api",
      "javax.inject",
    ],
    website: "https://maven.apache.org/plugins/maven-compiler-plugin/",
    vcs: "https://github.com/apache/maven-compiler-plugin",
  },
  {
    type: "maven",
    group: "org.apache.maven.shared",
    name: "maven-shared-utils",
    versions: ["3.4.2", "3.2.1"],
    dependencies: ["commons-io", "plexus-utils", "slf4j-api"],
    website: "https://maven.apache.org/shared/maven-shared-utils/",
    vcs: "https://github.com/apache/maven-shared-utils",
  },
  {
    type: "maven",
    group: "org.hiero.sdk",
    name: "hiero-sdk-java",
    versions: ["2.6.0-SNAPSHOT", "2.5.0", "2.4.0"],
    dependencies: [
      "bcprov",
      "jackson-databind",
      "guava",
      "slf4j-api",
      "log4j-core",
    ],
    website: "https://hiero.org/",
    vcs: "https://github.com/hiero-ledger/hiero-sdk-java",
  },
  {
    type: "maven",
    group: "org.hiero",
    name: "hiero-enterprise-spring",
    versions: ["0.9.0"],
    dependencies: ["jackson-databind", "snakeyaml", "slf4j-api"],
    vcs: "https://github.com/hiero-ledger/hiero-enterprise-java",
  },
  {
    type: "maven",
    group: "org.hiero.block",
    name: "hiero-block-node",
    versions: ["0.5.0", "0.4.0", "0.3.0"],
    dependencies: [
      "netty-codec-http2",
      "logback-classic",
      "slf4j-api",
      "jackson-databind",
      "bcprov",
      "guava",
    ],
    vcs: "https://github.com/hiero-ledger/hiero-block-node",
  },
  {
    type: "maven",
    group: "org.hiero.mirror",
    name: "hiero-mirror-node",
    versions: ["0.120.0", "0.119.0", "0.118.1"],
    dependencies: [
      "spring-beans",
      "logback-classic",
      "jackson-databind",
      "snakeyaml",
      "h2",
      "netty-codec-http2",
      "commons-text",
    ],
    vcs: "https://github.com/hiero-ledger/hiero-mirror-node",
  },
  {
    type: "npm",
    name: "hiero-sdk-js",
    versions: ["2.58.0", "2.57.0", "2.56.0"],
    dependencies: ["axios", "lodash", "semver", "commander"],
    vcs: "https://github.com/hiero-ledger/hiero-sdk-js",
  },
  {
    type: "pypi",
    name: "hiero-did-sdk-python",
    versions: ["0.2.0", "0.1.0"],
    dependencies: ["requests", "urllib3", "pyyaml", "protobuf"],
    vcs: "https://github.com/hiero-ledger/hiero-did-sdk-python",
  },
  {
    type: "pypi",
    name: "hiero-sdk-python",
    versions: ["0.1.2", "0.1.1"],
    dependencies: ["requests", "grpcio", "protobuf"],
    vcs: "https://github.com/hiero-ledger/hiero-sdk-python",
  },
  // Matches no tracked project.
  {
    type: "npm",
    name: "sbom-viewer",
    versions: ["1.4.0", "1.3.2"],
    dependencies: ["commander", "semver"],
  },
  // Untracked too, and stuck on old dependencies in every version.
  {
    type: "npm",
    name: "docs-site",
    versions: ["2.1.0", "2.0.0"],
    outdated: true,
    dependencies: ["minimist", "lodash", "axios"],
  },
];
