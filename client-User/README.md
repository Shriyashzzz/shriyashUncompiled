# client-User

The public-facing frontend for ** &lt; Shriyash Uncompiled /> &gt;**.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Install & Run](#install--run)
- [Folder Structure](#folder-structure)
- [Environment Variables](#environment-variables-clientuserenv)
- [Connecting to the API](#connecting-to-the-api)

## Features

- Home page: the newest post as a big card (with the optional author's note), the next two as smaller cards, and an archive with one line per older post
- Full post view with Markdown rendering (headings, tables, code blocks with syntax highlighting, etc.)
- Comment on posts: signed in, or as a guest with a name and email (the email is never shown) and an optional website
- Love/unlove posts: no account or details needed; guests get an anonymous id kept in their browser
- About page, feedback form, newsletter sign-up, RSS feed
- Search posts by title
- Light and dark theme, and a layout that works on phones
- Signup / login / logout with JWT-based auth (via cookie)

## Tech Stack

- React
- Redux (state management)
- TypeScript
- React Router
- Tailwind CSS 4
- Radix UI
- react-markdown + remark-gfm + rehype-raw + rehype-sanitize + rehype-highlight (safe Markdown rendering with syntax highlighting)

## Install & Run

```bash
cd client-User
npm install
npm run dev
```

## Folder Structure

```
client-User/
├── src/
│   ├── components/
│   ├── Pages/
│   ├── hooks/
│   ├── store/
│   ├── utils/
│   ├── assets/
│   ├── index.css
│   ├── main.tsx
│   └── router.tsx
└── .env
```

## Environment Variables (`client-User/.env`)

```
VITE_API_URL=

```

Set this to the base URL of the server (e.g. `http://localhost:PORT/api`).

## Connecting to the API

This app talks to the `server` backend documented in the root [server README](../server/README.md). Authenticated requests rely on the `auth_token` cookie set at login/signup — make sure `CLIENT_USER_URL` in the server's `.env` matches this app's dev URL so CORS and cookies work correctly.
