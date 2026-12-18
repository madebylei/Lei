// Loads profile/data/github.json if present, otherwise builds deterministic
// sample data so the renderer always has something to draw.

import { readFile } from "node:fs/promises";
import { rng, hashStr } from "./svg.mjs";

const DAY = 86400000;

export function computeStreaks(days) {
  // days: [{date:'YYYY-MM-DD', count:n}] sorted ascending
  const today = new Date().toISOString().slice(0, 10);
  let longest = { days: 0, start: null, end: null };
  let cur = { days: 0, start: null, end: null };
  let run = [];
  const flush = () => {
    if (run.length > longest.days) {
      longest = { days: run.length, start: run[0].date, end: run[run.length - 1].date };
    }
    run = [];
  };
  for (const d of days) {
    if (d.count > 0) run.push(d);
    else flush();
  }
  flush();
  // current streak: run ending today (or yesterday)
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i];
    if (d.count > 0) {
      if (cur.days === 0) cur.end = d.date;
      cur.days++;
      cur.start = d.date;
    } else if (cur.days > 0 || d.date < today) {
      break;
    }
  }
  return { longest, current: cur };
}

export function normalize(raw, username) {
  // Flatten weeks -> days array
  const days = [];
  for (const wk of raw.calendar.weeks) {
    for (const d of wk.contributionDays) days.push({ date: d.date, count: d.contributionCount });
  }
  return {
    username,
    totals: raw.totals,
    languages: raw.languages,
    days,
    totalContributions: raw.calendar.totalContributions,
    streaks: computeStreaks(days),
    sample: !!raw.sample,
  };
}

export function makeSample(username) {
  const rand = rng(parseInt(hashStr(username).slice(0, 8), 16));
  const days = [];
  const end = new Date();
  const start = new Date(end.getTime() - 364 * DAY);
  // align start to a Sunday
  start.setDate(start.getDate() - start.getDay());
  // plant a longest streak of ~16 days about 2 months ago
  const streakStart = Math.floor(rand() * 200) + 60;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const idx = Math.round((d - start) / DAY);
    const date = d.toISOString().slice(0, 10);
    let count;
    if (idx >= streakStart && idx < streakStart + 16) count = 1 + Math.floor(rand() * 8);
    else if (rand() < 0.45) count = 0;
    else count = 1 + Math.floor(Math.pow(rand(), 2.2) * 9);
    days.push({ date, count });
  }
  // make the last few days active so "current streak" is real
  for (let i = days.length - 1; i > days.length - 5; i--) days[i].count = Math.max(1, days[i].count);

  const totals = {
    commits: 1200 + Math.floor(rand() * 900),
    prs: 40 + Math.floor(rand() * 60),
    issues: 15 + Math.floor(rand() * 40),
    stars: 30 + Math.floor(rand() * 180),
    repos: 8 + Math.floor(rand() * 20),
  };
  const langs = [
    ["JavaScript", "#f1e05a", 42],
    ["TypeScript", "#3178c6", 28],
    ["CSS", "#663399", 12],
    ["HTML", "#e34c26", 9],
    ["Shell", "#89e051", 5],
  ];
  const languages = langs.map(([name, color, pct]) => ({ name, color, pct }));
  const raw = {
    sample: true,
    totals,
    languages,
    calendar: { totalContributions: days.reduce((s, d) => s + d.count, 0), weeks: daysToWeeks(days) },
  };
  return normalize(raw, username);
}

export function daysToWeeks(days) {
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push({ contributionDays: days.slice(i, i + 7).map((d) => ({ date: d.date, contributionCount: d.count })) });
  }
  return weeks;
}

export async function loadData(username, dataPath) {
  try {
    const raw = JSON.parse(await readFile(dataPath, "utf8"));
    return normalize(raw, username);
  } catch {
    return makeSample(username);
  }
}
