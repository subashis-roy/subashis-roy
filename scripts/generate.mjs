#!/usr/bin/env node
/**
 * Monochrome Animated Square SVG Generator for GitHub Profile README
 * Zero external dependencies (Node.js 20+).
 *
 * Usage:
 *   GH_TOKEN=... node scripts/generate.mjs
 *   node scripts/generate.mjs --input path/to/gh_profile.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'assets');
const CONFIG_PATH = path.join(ROOT, 'profile.config.json');
const AVATAR_MATRIX_PATH = path.join(ASSETS_DIR, 'avatar-matrix.json');

const FONT_MONO = "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

const PALETTES = {
  coral: {
    dark: {
      accent: '#fb7185',
      accentBright: '#fda4af',
      ramp: ['#161b22', '#4c1124', '#9f1239', '#e11d48', '#fb7185'],
      waffle: ['#fb7185', '#e11d48', '#9f1239', '#522230', '#2d1c22'],
      portraitBg: '#090608',
      portraitStops: [[12, 6, 9], [159, 18, 57], [251, 113, 133], [255, 228, 232]]
    },
    light: {
      accent: '#e11d48',
      accentBright: '#be123c',
      ramp: ['#ebedf0', '#fecdd3', '#fda4af', '#fb7185', '#e11d48'],
      waffle: ['#e11d48', '#fb7185', '#fda4af', '#d6b4bc', '#e5e7eb'],
      portraitBg: '#fdf2f4',
      portraitStops: [[42, 10, 20], [159, 18, 57], [244, 114, 134], [255, 241, 242]]
    }
  },
  amber: {
    dark: {
      accent: '#f59e0b',
      accentBright: '#fcd34d',
      ramp: ['#161b22', '#451a03', '#92400e', '#d97706', '#f59e0b'],
      waffle: ['#f59e0b', '#d97706', '#92400e', '#4f3318', '#2a2117'],
      portraitBg: '#090805',
      portraitStops: [[12, 9, 5], [146, 64, 14], [245, 158, 11], [254, 243, 199]]
    },
    light: {
      accent: '#d97706',
      accentBright: '#b45309',
      ramp: ['#ebedf0', '#fde68a', '#fcd34d', '#f59e0b', '#d97706'],
      waffle: ['#d97706', '#f59e0b', '#fbbf24', '#d6c39e', '#e5e7eb'],
      portraitBg: '#fffbeb',
      portraitStops: [[38, 22, 6], [146, 64, 14], [234, 160, 40], [255, 251, 235]]
    }
  },
  emerald: {
    dark: {
      accent: '#10b981',
      accentBright: '#6ee7b7',
      ramp: ['#161b22', '#064e3b', '#047857', '#059669', '#10b981'],
      waffle: ['#10b981', '#059669', '#047857', '#1a4236', '#1a2723'],
      portraitBg: '#050a08',
      portraitStops: [[6, 13, 10], [4, 120, 87], [16, 185, 129], [209, 250, 229]]
    },
    light: {
      accent: '#059669',
      accentBright: '#047857',
      ramp: ['#ebedf0', '#a7f3d0', '#6ee7b7', '#34d399', '#059669'],
      waffle: ['#059669', '#10b981', '#6ee7b7', '#b3d8cb', '#e5e7eb'],
      portraitBg: '#ecfdf5',
      portraitStops: [[6, 36, 26], [4, 120, 87], [52, 211, 153], [236, 253, 245]]
    }
  },
  cyan: {
    dark: {
      accent: '#38bdf8',
      accentBright: '#bae6fd',
      ramp: ['#161b22', '#0c4a6e', '#0369a1', '#0284c7', '#38bdf8'],
      waffle: ['#38bdf8', '#0284c7', '#0369a1', '#1c3f57', '#18242e'],
      portraitBg: '#06090d',
      portraitStops: [[7, 11, 16], [3, 105, 161], [56, 189, 248], [224, 242, 254]]
    },
    light: {
      accent: '#0284c7',
      accentBright: '#0369a1',
      ramp: ['#ebedf0', '#bae6fd', '#7dd3fc', '#38bdf8', '#0284c7'],
      waffle: ['#0284c7', '#38bdf8', '#7dd3fc', '#b4d4e6', '#e5e7eb'],
      portraitBg: '#f0f9ff',
      portraitStops: [[8, 30, 48], [3, 105, 161], [56, 189, 248], [240, 249, 255]]
    }
  },
  crimson: {
    dark: {
      accent: '#ef4444',
      accentBright: '#fca5a5',
      ramp: ['#161b22', '#450a0a', '#991b1b', '#dc2626', '#ef4444'],
      waffle: ['#ef4444', '#dc2626', '#991b1b', '#4c1d1d', '#291a1a'],
      portraitBg: '#0a0505',
      portraitStops: [[12, 5, 5], [153, 27, 27], [239, 68, 68], [254, 226, 226]]
    },
    light: {
      accent: '#dc2626',
      accentBright: '#b91c1c',
      ramp: ['#ebedf0', '#fecaca', '#fca5a5', '#f87171', '#dc2626'],
      waffle: ['#dc2626', '#ef4444', '#fca5a5', '#d6b4b4', '#e5e7eb'],
      portraitBg: '#fef2f2',
      portraitStops: [[42, 10, 10], [153, 27, 27], [239, 68, 68], [254, 242, 242]]
    }
  },
  monochrome: {
    dark: {
      accent: '#f0f6fc',
      accentBright: '#ffffff',
      ramp: ['#161b22', '#30363d', '#6e7681', '#b1bac4', '#f0f6fc'],
      waffle: ['#f0f6fc', '#b1bac4', '#6e7681', '#30363d', '#161b22'],
      portraitBg: '#07090b',
      portraitStops: [[8, 8, 8], [96, 96, 96], [190, 190, 190], [248, 248, 248]]
    },
    light: {
      accent: '#0d1117',
      accentBright: '#000000',
      ramp: ['#ebedf0', '#c9d1d9', '#8b949e', '#484f58', '#0d1117'],
      waffle: ['#0d1117', '#484f58', '#8b949e', '#c9d1d9', '#ebedf0'],
      portraitBg: '#f3f4f6',
      portraitStops: [[22, 22, 22], [100, 100, 100], [185, 185, 185], [243, 244, 246]]
    }
  }
};

function buildThemes(accentName = 'coral') {
  const p = PALETTES[accentName] || PALETTES.coral;
  return {
    dark: {
      bg: '#0b0d10',
      surface: '#12161c',
      border: '#242a32',
      borderSoft: '#1b2028',
      ink: '#f0f6fc',
      inkSoft: '#c9d1d9',
      muted: '#8b949e',
      dim: '#484f58',
      badgeBg: '#161b22',
      badgeBorder: '#30363d',
      accent: p.dark.accent,
      accentBright: p.dark.accentBright,
      ramp: p.dark.ramp,
      waffle: p.dark.waffle,
      portraitBg: p.dark.portraitBg,
      portraitStops: p.dark.portraitStops,
      isLight: false
    },
    light: {
      bg: '#fafbfc',
      surface: '#f3f4f6',
      border: '#d0d7de',
      borderSoft: '#e5e7eb',
      ink: '#0d1117',
      inkSoft: '#24292f',
      muted: '#57606a',
      dim: '#8c959f',
      badgeBg: '#eef1f4',
      badgeBorder: '#d0d7de',
      accent: p.light.accent,
      accentBright: p.light.accentBright,
      ramp: p.light.ramp,
      waffle: p.light.waffle,
      portraitBg: p.light.portraitBg,
      portraitStops: p.light.portraitStops,
      isLight: true
    }
  };
}

function sampleGradient(stops, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * frac),
    Math.round(a[1] + (b[1] - a[1]) * frac),
    Math.round(a[2] + (b[2] - a[2]) * frac)
  ];
}

// 5x7 dot-matrix bitmap font for uppercase letters, digits, and space
const GLYPHS = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  ' ': ['000', '000', '000', '000', '000', '000', '000']
};

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  let idx = 0;
  for (; idx < words.length; idx++) {
    const w = words[idx];
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines) {
        // Overflowed maxLines
        break;
      }
    }
  }
  if (cur && lines.length < maxLines) {
    lines.push(cur);
    cur = '';
  }
  const hasOverflow = idx < words.length || Boolean(cur);
  if (hasOverflow && lines.length > 0) {
    let last = lines[lines.length - 1];
    if (last.length > maxChars - 1) last = last.slice(0, maxChars - 1);
    lines[lines.length - 1] = last.replace(/[.,;:\s]+$/, '') + '…';
  }
  return lines;
}

function formatNum(n) {
  if (n >= 10000) return (n / 1000).toFixed(1) + 'k';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

async function fetchGitHubProfile(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        name
        login
        bio
        location
        company
        websiteUrl
        followers { totalCount }
        following { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: STARGAZERS, direction: DESC}) {
          totalCount
          nodes {
            name
            description
            url
            stargazerCount
            forkCount
            isPrivate
            primaryLanguage { name }
            languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
              edges {
                size
                node { name }
              }
            }
            repositoryTopics(first: 5) {
              nodes { topic { name } }
            }
          }
        }
        pinnedItems(first: 6, types: REPOSITORY) {
          nodes {
            ... on Repository {
              name
              description
              url
              stargazerCount
              forkCount
              primaryLanguage { name }
              repositoryTopics(first: 4) {
                nodes { topic { name } }
              }
            }
          }
        }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
                weekday
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'subashis-roy-profile-generator'
    },
    body: JSON.stringify({ query, variables: { login: username } })
  });

  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data.user;
}

function computeStats(user) {
  const repos = (user.repositories?.nodes || []).filter((r) => !r.isPrivate);
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);
  const totalContributions = user.contributionsCollection?.contributionCalendar?.totalContributions || 0;
  const totalCommits =
    (user.contributionsCollection?.totalCommitContributions || 0) +
    (user.contributionsCollection?.restrictedContributionsCount || 0);
  const publicRepos = repos.length || user.repositories?.totalCount || 0;
  const followers = user.followers?.totalCount || 0;

  // Language breakdown across public non-fork repos
  const langBytes = new Map();
  for (const r of repos) {
    for (const edge of r.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      langBytes.set(name, (langBytes.get(name) || 0) + edge.size);
    }
  }
  const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0) || 1;
  const languages = [...langBytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, bytes]) => ({
      name,
      pct: (bytes / totalBytes) * 100
    }));

  // Compute longest & current streaks from contribution calendar
  const weeks = user.contributionsCollection?.contributionCalendar?.weeks || [];
  const days = weeks.flatMap((w) => w.contributionDays || []);
  let longestStreak = 0;
  let running = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      currentStreak += 1;
    } else if (i === days.length - 1) {
      // Allow today to still be 0 without breaking yesterday's active streak
      continue;
    } else {
      break;
    }
  }

  return {
    totalContributions,
    totalCommits,
    publicRepos,
    totalStars,
    followers,
    languages,
    weeks,
    longestStreak,
    currentStreak
  };
}

// ---------------------------------------------------------------------------
// 1. HERO CARD (880 x 240)
// ---------------------------------------------------------------------------
function renderHero(config, matrix, theme) {
  const W = 880;
  const H = 240;

  // Portrait mosaic: 40x40 inside 200x200 box at (20, 20)
  const n = matrix?.size || 40;
  const cell = 192 / n;
  const px0 = 24;
  const py0 = 24;
  const portraitRects = [];

  if (matrix?.grid) {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const entry = matrix.grid[y][x];
        const lum = Array.isArray(entry) ? entry[0] : entry;
        const mask = Array.isArray(entry) ? entry[1] : (lum > 0.04 ? 1 : 0);
        if (mask < 0.06) continue;

        const rgb = sampleGradient(theme.portraitStops, lum);
        const bgRgb = theme.isLight ? [253, 242, 244] : [9, 6, 8];
        const r = Math.round(bgRgb[0] + (rgb[0] - bgRgb[0]) * mask);
        const g = Math.round(bgRgb[1] + (rgb[1] - bgRgb[1]) * mask);
        const b = Math.round(bgRgb[2] + (rgb[2] - bgRgb[2]) * mask);
        const fill = `rgb(${r},${g},${b})`;
        const delay = ((x + y) * 0.011).toFixed(2);
        const rx = (px0 + x * cell).toFixed(1);
        const ry = (py0 + y * cell).toFixed(1);
        const sz = (cell - 0.8).toFixed(1);
        portraitRects.push(
          `<rect x="${rx}" y="${ry}" width="${sz}" height="${sz}" rx="0.9" fill="${fill}" class="sq" style="animation-delay:${delay}s"/>`
        );
      }
    }
  }

  // Dot-matrix display name
  const name = (config.displayName || config.username).toUpperCase();
  const dot = 11;
  const gap = 2;
  const step = dot + gap;
  const nameX0 = 252;
  const nameY0 = 36;
  const nameRects = [];
  let cursorX = nameX0;

  for (let ci = 0; ci < name.length; ci++) {
    const ch = name[ci];
    const glyph = GLYPHS[ch] || GLYPHS[' '];
    const cols = glyph[0].length;
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < cols; c++) {
        if (glyph[r][c] === '1') {
          // Subtle top-to-bottom monochrome brightness gradient on the letters
          const shadeIdx = r <= 2 ? 4 : r <= 4 ? 3 : 2;
          const fill = theme.ramp[shadeIdx];
          const delay = (0.08 + ci * 0.06 + (r + c) * 0.015).toFixed(2);
          nameRects.push(
            `<rect x="${cursorX + c * step}" y="${nameY0 + r * step}" width="${dot}" height="${dot}" rx="2" fill="${fill}" class="sq" style="animation-delay:${delay}s"/>`
          );
        }
      }
    }
    cursorX += (cols + 1) * step;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(config.displayName)} — ${esc(config.subtitle)}">
  <style>
    @keyframes sqIn {
      0% { opacity: 0; transform: scale(0.4); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes fadeUp {
      0% { opacity: 0; transform: translateY(6px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.15; }
    }
    .sq { transform-box: fill-box; transform-origin: center; animation: sqIn 0.35s cubic-bezier(0.22,1,0.36,1) both; }
    .meta { animation: fadeUp 0.5s ease-out 0.45s both; }
    .cursor { animation: blink 1.2s infinite; }
    @media (prefers-reduced-motion: reduce) { .sq, .meta, .cursor { animation: none !important; opacity: 1 !important; } }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>

  <!-- Portrait frame -->
  <rect x="20" y="20" width="200" height="200" rx="8" fill="${theme.portraitBg}" stroke="${theme.borderSoft}"/>
  ${portraitRects.join('\n  ')}

  <!-- Dot-matrix name -->
  ${nameRects.join('\n  ')}

  <!-- Role & metadata -->
  <g class="meta">
    <text x="${nameX0}" y="156" font-family="${FONT_SANS}" font-size="16" font-weight="600" fill="${theme.ink}">${esc(config.subtitle)}</text>
    <rect x="${nameX0}" y="176" width="8" height="8" rx="1.5" fill="${theme.accent}"/>
    <text x="${nameX0 + 16}" y="184" font-family="${FONT_MONO}" font-size="12.5" fill="${theme.muted}">${esc(config.location)}</text>

    <rect x="${nameX0}" y="198" width="166" height="22" rx="4" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}"/>
    <text x="${nameX0 + 10}" y="213" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.inkSoft}">@${esc(config.username)}</text>
    <rect x="${nameX0 + 148}" y="204" width="6" height="10" rx="1" fill="${theme.accent}" class="cursor"/>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. ABOUT CARD (git log --graph) (880 x 244)
// ---------------------------------------------------------------------------
function renderAbout(config, theme) {
  const W = 880;
  const rows = config.about || [];
  const rowH = 34;
  const startY = 66;
  const H = startY + rows.length * rowH + 18;

  const lineTop = startY;
  const lineBottom = startY + (rows.length - 1) * rowH;

  const items = rows.map((item, i) => {
    const y = startY + i * rowH;
    const isHead = i === 0;
    const nodeFill = isHead ? theme.accent : theme.ramp[3];
    const delay = (0.12 + i * 0.08).toFixed(2);
    const refText = item.ref ? `(${item.ref})` : '';
    const refOffset = refText ? 112 : 0;

    return `<g class="row" style="animation-delay:${delay}s">
      <rect x="27" y="${y - 5}" width="10" height="10" rx="2" fill="${nodeFill}" stroke="${theme.bg}" stroke-width="2"/>
      <text x="52" y="${y + 4}" font-family="${FONT_MONO}" font-size="12.5" fill="${theme.muted}">${esc(item.hash)}</text>
      ${refText ? `<text x="114" y="${y + 4}" font-family="${FONT_MONO}" font-size="12" font-weight="600" fill="${theme.accent}">${esc(refText)}</text>` : ''}
      <text x="${114 + refOffset}" y="${y + 4}" font-family="${FONT_SANS}" font-size="13" fill="${isHead ? theme.ink : theme.inkSoft}">${esc(item.message)}</text>
      <text x="${W - 24}" y="${y + 4}" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.dim}">${esc(item.when || '')}</text>
    </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="About — git log timeline">
  <style>
    @keyframes rowIn {
      0% { opacity: 0; transform: translateX(-6px); }
      100% { opacity: 1; transform: translateX(0); }
    }
    .row { animation: rowIn 0.4s ease-out both; }
    @media (prefers-reduced-motion: reduce) { .row { animation: none !important; opacity: 1 !important; } }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>

  <!-- Header -->
  <rect x="24" y="21" width="9" height="9" rx="1.5" fill="${theme.accent}"/>
  <text x="41" y="30" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" fill="${theme.ink}">about</text>
  <text x="94" y="30" font-family="${FONT_MONO}" font-size="12" fill="${theme.dim}">git log --graph --oneline</text>
  <line x1="24" y1="43" x2="${W - 24}" y2="43" stroke="${theme.borderSoft}"/>

  <!-- Vertical git graph rail -->
  <line x1="32" y1="${lineTop}" x2="32" y2="${lineBottom}" stroke="${theme.ramp[2]}" stroke-width="2" opacity="0.65"/>

  ${items.join('\n  ')}
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. STACK CARD (ls ~/stack) (880 x 146)
// ---------------------------------------------------------------------------
function renderStack(config, theme) {
  const W = 880;
  const H = 146;
  const stack = (config.stack || []).slice(0, 8);
  const padX = 24;
  const gap = 12;
  const cardW = Math.floor((W - padX * 2 - gap * (stack.length - 1)) / stack.length);
  const cardH = 74;
  const cardY = 54;

  const tiles = stack.map((item, i) => {
    const x = padX + i * (cardW + gap);
    const cx = x + cardW / 2;
    const delay = (0.06 + i * 0.06).toFixed(2);
    return `<g class="tile" style="animation-delay:${delay}s">
      <rect x="${x}" y="${cardY}" width="${cardW}" height="${cardH}" rx="8" fill="${theme.surface}" stroke="${theme.border}"/>
      <rect x="${cx - 17}" y="${cardY + 12}" width="34" height="28" rx="5" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}"/>
      <text x="${cx}" y="${cardY + 31}" text-anchor="middle" font-family="${FONT_MONO}" font-size="12.5" font-weight="700" fill="${theme.accent}">${esc(item.code)}</text>
      <text x="${cx}" y="${cardY + 58}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${theme.muted}">${esc(item.label)}</text>
    </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack">
  <style>
    @keyframes tileIn {
      0% { opacity: 0; transform: translateY(6px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .tile { animation: tileIn 0.38s ease-out both; }
    @media (prefers-reduced-motion: reduce) { .tile { animation: none !important; opacity: 1 !important; } }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>

  <rect x="24" y="21" width="9" height="9" rx="1.5" fill="${theme.accent}"/>
  <text x="41" y="30" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" fill="${theme.ink}">stack</text>
  <text x="94" y="30" font-family="${FONT_MONO}" font-size="12" fill="${theme.dim}">ls ~/stack | wc -l  # ${stack.length}</text>

  ${tiles.join('\n  ')}
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. STATS & LANGUAGES CARD (880 x 224)
// ---------------------------------------------------------------------------
function renderStats(stats, theme) {
  const W = 880;
  const H = 224;

  // Left half: 5 segmented vertical square-bar columns
  const metrics = [
    { label: 'contribs', value: stats.totalContributions },
    { label: 'commits', value: stats.totalCommits },
    { label: 'repos', value: stats.publicRepos },
    { label: 'stars', value: stats.totalStars },
    { label: 'followers', value: stats.followers }
  ];

  const maxVal = Math.max(...metrics.map((m) => m.value), 1);
  const maxSegs = 10;
  const segW = 46;
  const segH = 8;
  const segGap = 3;
  const baseY = 186;
  const startX = 34;
  const colGap = 34;

  const barCols = metrics.map((m, ci) => {
    const x = startX + ci * (segW + colGap);
    // Log-scaled height so small non-zero numbers (like stars/followers) remain legible alongside larger counts
    const ratio = m.value === 0 ? 0 : Math.log10(m.value + 1) / Math.log10(maxVal + 1);
    const activeSegs = m.value === 0 ? 1 : Math.max(2, Math.round(ratio * maxSegs));

    const segs = [];
    for (let s = 0; s < activeSegs; s++) {
      const y = baseY - (s + 1) * (segH + segGap);
      // Bottom-to-top monochrome ramp
      const rampIdx = Math.min(4, Math.max(1, Math.round((s / Math.max(activeSegs - 1, 1)) * 3) + 1));
      const fill = m.value === 0 ? theme.ramp[0] : theme.ramp[rampIdx];
      const delay = (0.06 + ci * 0.07 + s * 0.035).toFixed(2);
      segs.push(
        `<rect x="${x}" y="${y}" width="${segW}" height="${segH}" rx="2" fill="${fill}" class="seg" style="animation-delay:${delay}s"/>`
      );
    }

    const topY = baseY - activeSegs * (segH + segGap) - 8;
    return `<g>
      ${segs.join('\n      ')}
      <text x="${x + segW / 2}" y="${topY}" text-anchor="middle" font-family="${FONT_MONO}" font-size="13" font-weight="700" fill="${theme.ink}">${esc(formatNum(m.value))}</text>
      <text x="${x + segW / 2}" y="204" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" fill="${theme.muted}">${esc(m.label)}</text>
    </g>`;
  });

  // Right half: 10x6 (60 squares) monochrome waffle chart + language legend
  const langs = stats.languages.length > 0 ? stats.languages : [{ name: 'Python', pct: 100 }];
  const totalCells = 60;
  const cellCounts = langs.map((l) => Math.max(1, Math.round((l.pct / 100) * totalCells)));
  let sumCells = cellCounts.reduce((a, b) => a + b, 0);
  // Adjust largest bucket so total equals 60 exactly
  if (cellCounts.length > 0) cellCounts[0] += totalCells - sumCells;

  const langRamp = theme.waffle;
  const cellColors = [];
  cellCounts.forEach((count, li) => {
    const col = langRamp[Math.min(li, langRamp.length - 1)];
    for (let k = 0; k < Math.max(0, count); k++) cellColors.push(col);
  });

  const wx0 = 474;
  const wy0 = 70;
  const wCell = 15;
  const wGap = 4;
  const waffleRects = [];
  for (let idx = 0; idx < totalCells; idx++) {
    const col = idx % 10;
    const row = Math.floor(idx / 10);
    const fill = cellColors[idx] || theme.ramp[0];
    const delay = (0.1 + (row + col) * 0.025).toFixed(2);
    waffleRects.push(
      `<rect x="${wx0 + col * (wCell + wGap)}" y="${wy0 + row * (wCell + wGap)}" width="${wCell}" height="${wCell}" rx="2.5" fill="${fill}" stroke="${theme.borderSoft}" stroke-width="0.5" class="seg" style="animation-delay:${delay}s"/>`
    );
  }

  const legendX = 684;
  const legendItems = langs.map((l, i) => {
    const y = 76 + i * 24;
    const fill = langRamp[Math.min(i, langRamp.length - 1)];
    return `<g>
      <rect x="${legendX}" y="${y - 9}" width="10" height="10" rx="2" fill="${fill}" stroke="${theme.border}" stroke-width="0.6"/>
      <text x="${legendX + 18}" y="${y}" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.inkSoft}">${esc(l.name)}</text>
      <text x="${W - 24}" y="${y}" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.muted}">${l.pct.toFixed(1)}%</text>
    </g>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub stats and language breakdown">
  <style>
    @keyframes popIn {
      0% { opacity: 0; transform: scale(0.5); }
      100% { opacity: 1; transform: scale(1); }
    }
    .seg { transform-box: fill-box; transform-origin: center; animation: popIn 0.32s ease-out both; }
    @media (prefers-reduced-motion: reduce) { .seg { animation: none !important; opacity: 1 !important; } }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>

  <!-- Vertical divider -->
  <line x1="448" y1="20" x2="448" y2="${H - 20}" stroke="${theme.borderSoft}"/>

  <!-- Left header -->
  <rect x="24" y="21" width="9" height="9" rx="1.5" fill="${theme.accent}"/>
  <text x="41" y="30" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" fill="${theme.ink}">stats</text>
  <text x="94" y="30" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.dim}">gh api graphql</text>

  <!-- Right header -->
  <rect x="474" y="21" width="9" height="9" rx="1.5" fill="${theme.accent}"/>
  <text x="491" y="30" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" fill="${theme.ink}">languages</text>
  <text x="580" y="30" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.dim}">public repos</text>

  ${barCols.join('\n  ')}
  ${waffleRects.join('\n  ')}
  ${legendItems.join('\n  ')}
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. STREAK / CONTRIBUTION HEATMAP CARD (880 x 192)
// ---------------------------------------------------------------------------
function renderStreak(stats, theme) {
  const W = 880;
  const H = 192;
  const weeks = (stats.weeks || []).slice(-52);

  const cell = 12;
  const gap = 3;
  const step = cell + gap;
  const gridX = 56;
  const gridY = 66;

  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabels = [];
  let lastMonth = -1;

  const cells = [];
  weeks.forEach((week, wi) => {
    const firstDay = week.contributionDays?.[0];
    if (firstDay?.date) {
      const m = Number(firstDay.date.slice(5, 7)) - 1;
      if (m !== lastMonth && wi < weeks.length - 1) {
        if (wi > 0 && lastMonth !== -1 && monthLabels.length > 0) {
          // If previous label was at week 0 and next month arrives at week 1-2, drop the crowded week-0 label
          const prevX = gridX + 0 * step;
          if (wi <= 2 && monthLabels[monthLabels.length - 1].includes(`x="${prevX}"`)) {
            monthLabels.pop();
          }
        }
        lastMonth = m;
        monthLabels.push(
          `<text x="${gridX + wi * step}" y="${gridY - 10}" font-family="${FONT_MONO}" font-size="10.5" fill="${theme.muted}">${monthNames[m]}</text>`
        );
      }
    }

    for (const day of week.contributionDays || []) {
      const lvl = levelMap[day.contributionLevel] ?? 0;
      const fill = theme.ramp[lvl];
      const delay = (0.04 + wi * 0.015).toFixed(2);
      cells.push(
        `<rect x="${gridX + wi * step}" y="${gridY + day.weekday * step}" width="${cell}" height="${cell}" rx="2" fill="${fill}" class="day" style="animation-delay:${delay}s"/>`
      );
    }
  });

  // Legend bottom-right
  const legendCells = theme.ramp.map(
    (col, i) => `<rect x="${W - 118 + i * 15}" y="${H - 19}" width="10" height="10" rx="2" fill="${col}"/>`
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Contribution activity heatmap">
  <style>
    @keyframes dayIn {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }
    .day { animation: dayIn 0.35s ease-out both; }
    @media (prefers-reduced-motion: reduce) { .day { animation: none !important; opacity: 1 !important; } }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>

  <!-- Header -->
  <rect x="24" y="21" width="9" height="9" rx="1.5" fill="${theme.accent}"/>
  <text x="41" y="30" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" fill="${theme.ink}">activity</text>
  <text x="118" y="30" font-family="${FONT_MONO}" font-size="12" fill="${theme.dim}">last 52 weeks</text>

  <text x="${W - 24}" y="30" text-anchor="end" font-family="${FONT_MONO}" font-size="12" fill="${theme.muted}">
    <tspan fill="${theme.accent}" font-weight="700">${stats.totalContributions}</tspan> contributions  ·  longest streak <tspan fill="${theme.accent}" font-weight="700">${stats.longestStreak}d</tspan>
  </text>

  <!-- Month labels -->
  ${monthLabels.join('\n  ')}

  <!-- Day labels -->
  <text x="24" y="${gridY + 1 * step + 10}" font-family="${FONT_MONO}" font-size="10.5" fill="${theme.dim}">Mon</text>
  <text x="24" y="${gridY + 3 * step + 10}" font-family="${FONT_MONO}" font-size="10.5" fill="${theme.dim}">Wed</text>
  <text x="24" y="${gridY + 5 * step + 10}" font-family="${FONT_MONO}" font-size="10.5" fill="${theme.dim}">Fri</text>

  <!-- Heatmap squares -->
  ${cells.join('\n  ')}

  <!-- Footer legend -->
  <text x="${W - 150}" y="${H - 10}" font-family="${FONT_MONO}" font-size="10" fill="${theme.dim}">Less</text>
  ${legendCells.join('\n  ')}
  <text x="${W - 38}" y="${H - 10}" font-family="${FONT_MONO}" font-size="10" fill="${theme.dim}">More</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. PROJECTS SECTION HEADER (880 x 44) & INDIVIDUAL PROJECT CARDS (432 x 154)
// ---------------------------------------------------------------------------
function renderProjectsHeader(count, theme) {
  const W = 880;
  const H = 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pinned projects">
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}"/>
  <rect x="20" y="17" width="9" height="9" rx="1.5" fill="${theme.accent}"/>
  <text x="37" y="26" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" fill="${theme.ink}">projects</text>
  <text x="114" y="26" font-family="${FONT_MONO}" font-size="12" fill="${theme.dim}">gh repo list --pinned</text>
  <text x="${W - 20}" y="26" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.muted}">${count} pinned</text>
</svg>`;
}

function renderProjectCard(repo, fallback, index, theme) {
  const W = 432;
  const H = 154;
  const desc = (repo.description && repo.description.trim()) || fallback?.description || 'Open-source repository.';
  const lang = repo.primaryLanguage?.name || fallback?.language || 'Code';
  const liveTopics = (repo.repositoryTopics?.nodes || []).map((t) => t.topic.name);
  const tags = (liveTopics.length > 0 ? liveTopics : fallback?.tags || []).slice(0, 3);
  const descLines = wrapText(desc, 56, 2);

  // Subtle 3-square pulse indicator in top right
  const dots = [0, 1, 2].map((d) => {
    const fill = theme.ramp[2 + d];
    const delay = (index * 0.1 + d * 0.12).toFixed(2);
    return `<rect x="${W - 52 + d * 12}" y="22" width="7" height="7" rx="1.5" fill="${fill}" class="sq" style="animation-delay:${delay}s"/>`;
  });

  // Tag pills at bottom
  let tagX = 122;
  const tagPills = tags.map((t) => {
    const pillW = Math.max(40, t.length * 6.8 + 16);
    const el = `<g>
      <rect x="${tagX}" y="114" width="${pillW}" height="20" rx="4" fill="${theme.badgeBg}" stroke="${theme.badgeBorder}"/>
      <text x="${tagX + pillW / 2}" y="128" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${theme.muted}">${esc(t)}</text>
    </g>`;
    tagX += pillW + 8;
    return el;
  });

  const starText = repo.stargazerCount > 0 ? `★ ${repo.stargazerCount}` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(repo.name)}">
  <style>
    @keyframes sqIn {
      0% { opacity: 0; transform: scale(0.4); }
      100% { opacity: 1; transform: scale(1); }
    }
    .sq { transform-box: fill-box; transform-origin: center; animation: sqIn 0.35s ease-out both; }
    @media (prefers-reduced-motion: reduce) { .sq { animation: none !important; opacity: 1 !important; } }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>

  <!-- Repo glyph + name -->
  <rect x="20" y="20" width="12" height="14" rx="2" fill="none" stroke="${theme.muted}" stroke-width="1.4"/>
  <line x1="23" y1="25" x2="29" y2="25" stroke="${theme.muted}" stroke-width="1.2"/>
  <line x1="23" y1="29" x2="28" y2="29" stroke="${theme.muted}" stroke-width="1.2"/>

  <text x="40" y="31" font-family="${FONT_MONO}" font-size="14.5" font-weight="700" fill="${theme.accent}">${esc(repo.name)}</text>
  ${dots.join('\n  ')}

  <!-- Description -->
  <text x="20" y="62" font-family="${FONT_SANS}" font-size="13" fill="${theme.inkSoft}">${esc(descLines[0] || '')}</text>
  ${descLines[1] ? `<text x="20" y="82" font-family="${FONT_SANS}" font-size="13" fill="${theme.inkSoft}">${esc(descLines[1])}</text>` : ''}

  <!-- Bottom metadata -->
  <line x1="20" y1="102" x2="${W - 20}" y2="102" stroke="${theme.borderSoft}"/>
  <rect x="20" y="120" width="8" height="8" rx="1.5" fill="${theme.accent}"/>
  <text x="34" y="128" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" fill="${theme.inkSoft}">${esc(lang)}</text>
  ${tagPills.join('\n  ')}
  ${starText ? `<text x="${W - 20}" y="128" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.muted}">${esc(starText)}</text>` : ''}
</svg>`;
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------
async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const matrix = fs.existsSync(AVATAR_MATRIX_PATH)
    ? JSON.parse(fs.readFileSync(AVATAR_MATRIX_PATH, 'utf8'))
    : null;

  const inputFlagIdx = process.argv.indexOf('--input');
  let user;
  if (inputFlagIdx !== -1 && process.argv[inputFlagIdx + 1]) {
    user = JSON.parse(fs.readFileSync(process.argv[inputFlagIdx + 1], 'utf8'));
  } else {
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
    if (!token) {
      throw new Error('Missing GH_TOKEN or GITHUB_TOKEN environment variable.');
    }
    user = await fetchGitHubProfile(config.username, token);
  }

  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const stats = computeStats(user);
  const pinned = (user.pinnedItems?.nodes || []).slice(0, 6);

  const themes = buildThemes(config.accent || 'coral');
  for (const [mode, theme] of Object.entries(themes)) {
    fs.writeFileSync(path.join(ASSETS_DIR, `hero-${mode}.svg`), renderHero(config, matrix, theme));
    fs.writeFileSync(path.join(ASSETS_DIR, `about-${mode}.svg`), renderAbout(config, theme));
    fs.writeFileSync(path.join(ASSETS_DIR, `stack-${mode}.svg`), renderStack(config, theme));
    fs.writeFileSync(path.join(ASSETS_DIR, `stats-${mode}.svg`), renderStats(stats, theme));
    fs.writeFileSync(path.join(ASSETS_DIR, `streak-${mode}.svg`), renderStreak(stats, theme));
    fs.writeFileSync(
      path.join(ASSETS_DIR, `projects-header-${mode}.svg`),
      renderProjectsHeader(pinned.length, theme)
    );

    pinned.forEach((repo, i) => {
      const fallback = config.repoFallbacks?.[repo.name] || {};
      fs.writeFileSync(
        path.join(ASSETS_DIR, `proj-${i}-${mode}.svg`),
        renderProjectCard(repo, fallback, i, theme)
      );
    });
  }

  console.log(`Generated dark & light monochrome SVGs for @${config.username} (${pinned.length} pinned projects).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
