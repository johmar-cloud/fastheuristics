# THRESHOLD — Fast Heuristics Decision Training Game

A decision-making training game built on Klein's Recognition-Primed Decision (RPD) model and Gigerenzer's Fast & Frugal Heuristics. Developed by [Flow In Practice](https://flowvalue.substack.com).

## How It Works

Players face high-stakes scenarios (Business and Everyday) with incomplete information and a 90-second timer. Free-form answers are scored by Claude against model answers at the end of the session. Points are awarded for correct action, correct reasoning, speed, and cue discipline.

**Scoring per question (37 pts max):**
- Action match: 0 / 5 / 10
- Reason match: 0 / 3 / 7
- Timing: <20s=10, 20–35s=6, 35–60s=3, >60s=0
- Cues used: 0–1=10, 2=7, 3=4, 4–5=1

## Setup

### 1. Clone and push to GitHub

```bash
git clone https://github.com/johmar-cloud/fastheuristics
cd fastheuristics
```

### 2. Deploy to Vercel

Connect the `johmar-cloud/fastheuristics` repo in Vercel. No build step required — it's a static HTML file with one serverless function.

### 3. Add environment variable in Vercel

In your Vercel project settings → Environment Variables, add:

```
ANTHROPIC_API_KEY = sk-ant-...
```

This is used server-side only in `api/score.js`. The key is never exposed to the client.

## Project Structure

```
fastheuristics/
├── index.html       — Game UI (vanilla JS, no framework)
├── api/
│   └── score.js     — Vercel serverless function (proxies Claude API)
├── vercel.json      — Routing config
├── package.json     — Minimal Node metadata
└── README.md
```

## Scenario Content

30 scenarios across two categories:

**Business (20):** M&A (7) · Negotiation — Supplier, Client, Advisor (8) · Marketing (5)

**Everyday (10):** Social (4) · Logistics (2) · Finance (1) · Emergency (4)

Scenarios are drawn from the THRESHOLD scenario database (see accompanying Excel file). To add scenarios, edit the `S` array in `index.html` following the existing object structure.

## Model

Scoring uses `claude-haiku-4-5-20251001` via a single batch API call at session end. All answers are evaluated simultaneously — no per-question API calls during play.
