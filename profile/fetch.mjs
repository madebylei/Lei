// Fetches public GitHub data via the GraphQL API and writes it to
// profile/data/github.json. Needs GITHUB_TOKEN in the environment.
// With no token it prints a message and exits 0 so CI/local runs don't fail.

import { mkdir, writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(await readFile(path.join(root, "config.json"), "utf8"));

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log("GITHUB_TOKEN not set - skipping fetch. Render will use sample data.");
  process.exit(0);
}

const QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    name
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
          edges { size node { name color } }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
    pullRequests { totalCount }
    issues { totalCount }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "profile-cards",
  },
  body: JSON.stringify({ query: QUERY, variables: { login: config.username } }),
});

if (!res.ok) {
  console.error(`GitHub API error: ${res.status} ${res.statusText}`);
  process.exit(1);
}
const json = await res.json();
if (json.errors) {
  console.error("GraphQL errors:", JSON.stringify(json.errors));
  process.exit(1);
}
const u = json.data.user;
if (!u) {
  console.error(`No user found for login "${config.username}"`);
  process.exit(1);
}

// Aggregate language byte sizes across owned repos
const langBytes = new Map();
const langColors = new Map();
for (const repo of u.repositories.nodes) {
  for (const e of repo.languages.edges) {
    langBytes.set(e.node.name, (langBytes.get(e.node.name) || 0) + e.size);
    langColors.set(e.node.name, e.node.color || "#888");
  }
}
const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0) || 1;
const sortedLangs = [...langBytes.entries()].sort((a, b) => b[1] - a[1]);
const top = sortedLangs.slice(0, 5);
const restBytes = sortedLangs.slice(5).reduce((s, [, b]) => s + b, 0);
const languages = top.map(([name, bytes]) => ({
  name,
  color: langColors.get(name),
  pct: Math.round((bytes / totalBytes) * 1000) / 10,
}));
if (restBytes > 0) {
  languages.push({ name: "Other", color: "#8b8b8b", pct: Math.round((restBytes / totalBytes) * 1000) / 10 });
}

const out = {
  fetchedAt: new Date().toISOString(),
  totals: {
    commits: u.contributionsCollection.totalCommitContributions,
    prs: u.pullRequests.totalCount,
    issues: u.issues.totalCount,
    stars: u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0),
    repos: u.repositories.totalCount,
    followers: u.followers.totalCount,
  },
  languages,
  calendar: u.contributionsCollection.contributionCalendar,
};

await mkdir(path.join(root, "data"), { recursive: true });
await writeFile(path.join(root, "data", "github.json"), JSON.stringify(out, null, 2));
console.log(`Wrote profile/data/github.json for ${u.login}`);
console.log(`  contributions: ${out.calendar.totalContributions}, commits: ${out.totals.commits}, stars: ${out.totals.stars}`);
