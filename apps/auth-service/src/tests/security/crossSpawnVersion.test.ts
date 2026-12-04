import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Guards the locked version of cross-spawn, which is bumped for
// GHSA-ghv9-86vm-4v8m. It is a transitive dependency of foreground-child
// (via the test/build tooling), so there are no application call sites.
const LOCKFILE = join(dirname(fileURLToPath(import.meta.url)), "../../../../../pnpm-lock.yaml");
const MINIMUM = "7.1.0";

const lockfile = readFileSync(LOCKFILE, "utf8");
const parts = (version: string) => version.split("-")[0].split(".").map((p) => Number(p) || 0);

function compare(a: string, b: string): number {
  const [left, right] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i += 1) {
    if ((left[i] ?? 0) !== (right[i] ?? 0)) return (left[i] ?? 0) - (right[i] ?? 0);
  }
  return 0;
}

function resolved(name: string): string[] {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`^ {2}${escaped}@([0-9][^:()\\s]*)`, "gm");
  return [...lockfile.matchAll(pattern)].map((match) => match[1]);
}

describe("locked cross-spawn version", () => {
  it(`resolves cross-spawn to at least ${MINIMUM}`, () => {
    const versions = resolved("cross-spawn");
    expect(versions.length).toBeGreaterThan(0);
    for (const version of versions) {
      expect(compare(version, MINIMUM), `cross-spawn@${version} is below ${MINIMUM}`)
        .toBeGreaterThanOrEqual(0);
    }
  });
});
