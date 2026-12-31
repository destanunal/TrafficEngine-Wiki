// Inspect successful publisher runs. Only recognize the reviewed release workflow format.
import fs from "node:fs";
import assert from "node:assert/strict";
const api = "https://api.github.com/repos/destanunal/TrafficEngine/";
const read = async (path) => {
  const r = await fetch(api + path);
  if (!r.ok) throw Error(path + " HTTP " + r.status);
  return r.json();
};
const runs = await read("actions/runs?status=success&per_page=100");
for (const run of runs.workflow_runs) {
  const m = run.display_title.match(
    /^Traffic Engine ([0-9]+(?:\.[0-9]+)+) - publish \(curseforge\)$/,
  );
  if (!m) continue;
  const workflow = Buffer.from(
    (await read("contents/.github/workflows/release.yml?ref=" + run.head_sha))
      .content,
    "base64",
  ).toString();
  const fixedRelease =
    /RELEASE_CHANNEL:\s*release\b/.test(workflow) &&
    workflow.includes("RELEASE_VERSION: " + m[1] + "\n");
  const dispatchRelease =
    run.event === "workflow_dispatch" &&
    workflow.includes("RELEASE_CHANNEL: ${{ inputs.channel }}") &&
    workflow.includes("RELEASE_VERSION: ${{ inputs.version }}");
  if (!fixedRelease && !dispatchRelease) continue;

  const current = JSON.parse(fs.readFileSync("release.json"));
  const reviewed = current.run === run.id && current.channel === "release";
  const candidate = {
    version: m[1],
    channel: fixedRelease || reviewed ? "release" : null,
    run: run.id,
    workflow: run.head_sha,
    sources: {},
  };
  for (const mc of ["1.21.1", "1.20.1"]) {
    const [commit] = await read(
      "commits?sha=mc-" +
        mc +
        "&until=" +
        encodeURIComponent(run.created_at) +
        "&per_page=1",
    );
    const properties = Buffer.from(
      (await read("contents/gradle.properties?ref=" + commit.sha)).content,
      "base64",
    ).toString();
    assert.equal(properties.match(/mod_version\s*=\s*(\S+)/)[1], m[1]);
    candidate.sources[mc] = commit.sha;
  }
  console.log(run.html_url, JSON.stringify(candidate, null, 2));
  if (dispatchRelease && !reviewed)
    console.warn(
      "Verify the release channel and exact source checkouts in the publication job logs before pinning this candidate.",
    );
  if (JSON.stringify(candidate) !== JSON.stringify(current))
    console.warn(
      "Review the source commits against the publication before changing release.json.",
    );
  else console.log("Reviewed release matches the publisher.");
  process.exit(0);
}
throw Error(
  "No verifiable stable publication found. Review upstream workflow format.",
);
