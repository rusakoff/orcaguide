import {
  access,
  mkdir,
  mkdtemp,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

const repository = "https://api.github.com/repos/stablyai/orca";
const rawFiles = "https://raw.githubusercontent.com/stablyai/orca";
const docsPath = "docs/site/content/docs/";
const snapshots = path.resolve(".orca-upstream");

async function fetchFile(url) {
  const response = await fetch(url, {
    headers: { "user-agent": "orcaguide-docs-importer" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

async function main() {
  const latest = async () => {
    const response = await fetchFile(`${repository}/releases/latest`);
    return (await response.json()).tag_name;
  };
  const tag = process.argv[2] ?? (await latest());
  if (!/^v\d+\.\d+\.\d+$/.test(tag)) {
    throw new Error("Specify a stable Orca tag, for example v1.4.294.");
  }

  const destination = path.join(snapshots, tag);
  const exists = await access(destination).then(
    () => true,
    (error) => {
      if (error.code !== "ENOENT") throw error;
      return false;
    },
  );
  if (exists) {
    console.log(`Snapshot already exists at ${destination}`);
    return;
  }

  const response = await fetchFile(
    `${repository}/git/trees/${tag}?recursive=1`,
  );
  const tree = await response.json();
  if (tree.truncated || !/^[a-f0-9]{40}$/.test(tree.sha)) {
    throw new Error(`Incomplete Git tree at ${tag}`);
  }

  const files = tree.tree
    .filter((entry) => entry.type === "blob" && entry.path.startsWith(docsPath))
    .map((entry) => entry.path.slice(docsPath.length))
    .filter((name) =>
      /^(?:[a-z0-9-]+\/)*(?:[a-z0-9-]+\.mdx|meta\.json)$/.test(name),
    );
  if (!files.includes("index.mdx")) {
    throw new Error(`Orca Docs entry point missing at ${tag}`);
  }

  await mkdir(snapshots, { recursive: true });
  const staging = await mkdtemp(path.join(snapshots, ".import-"));
  try {
    for (let index = 0; index < files.length; index += 8) {
      const results = await Promise.allSettled(
        files.slice(index, index + 8).map(async (name) => {
          const url = `${rawFiles}/${tree.sha}/${docsPath}${name}`;
          const source = await fetchFile(url);
          const target = path.join(staging, name);
          await mkdir(path.dirname(target), { recursive: true });
          await writeFile(target, await source.text(), "utf8");
        }),
      );
      const failed = results.find((result) => result.status === "rejected");
      if (failed) throw failed.reason;
    }
    await rename(staging, destination);
  } catch (error) {
    await rm(staging, { recursive: true, force: true });
    throw error;
  }

  console.log(`Saved ${files.length} files at ${destination} (${tree.sha})`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
