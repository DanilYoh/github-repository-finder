# GitHub Repository Finder

A dependency-free GitHub API explorer with debounced search and a lightweight saved-repository comparison list.

## Highlights

- debounced repository search through the public GitHub API;
- cancellation of stale requests with `AbortController`;
- explicit loading, empty, duplicate, rate-limit and error states;
- safe DOM rendering without injecting API content as HTML;
- accessible labels, live status announcements and keyboard-friendly actions;
- responsive interface built with plain CSS.

## Stack

JavaScript · GitHub REST API · HTML · CSS · GitHub Actions

## Run locally

Open `index.html` through any static server, for example:

```bash
npx serve .
```

Validate JavaScript syntax:

```bash
node --check script.js
```
