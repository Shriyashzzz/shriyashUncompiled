# blog-shriyash

A personal full-stack blog web app with a REST API backend (Node.js / Express / TypeScript / Prisma) and two frontends: one for readers (`client-User`) and one CMS for admins (`client-Admin`).

Live at [blog.shriyash.dev](https://blog.shriyash.dev).

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Acknowledgements](#acknowledgements)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Design Choices](#design-choices)
- [Split Architecture](#split-architecture)
- [License](#license)

## Public Facing Front-End Preview

![Home Page](./static/home-page-client.png)
![View Post](./static/viewpost-client.png)
![Comment Section](./static/viewComment-client.png)

## Content Management System _Admin_ Front-End Preview

![Admin Home Page](./static/cms-home.png)
![Admin Edit Page](./static/cms-edit.png)
![Admin New Page](./static/cms-new.png)

## Features

**For readers**

- Home page with the newest post up top, the next two as cards, and an archive with one line per older post. The "The Archive" link on a post scrolls straight to it.
- Comments without an account: guests leave their name and email (never shown) and an optional website. Signed-in readers comment as themselves.
- Likes without an account: one click, no details asked. Each browser gets an anonymous id, so it's still one like per post.
- An optional author's note on the newest post, written in the CMS.
- Light and dark theme ("After hours"), RSS feed, search, newsletter sign-up, and a feedback form.
- Works on phones: the post toolbox folds into the end of the post, and long labels shorten instead of wrapping.

**For me (the CMS)**

- WYSIWYG Markdown editor with a live preview that uses the same styles as the blog.
- Drafts, publishing, the author's note, and comment moderation (guest comments show their email and website).
- The whole About page and the "Hire Shriyash" panels are edited from the CMS.
- Newsletters sent from a background queue.

## Tech Stack

- **Frontend:** React 19, Redux Toolkit, TypeScript, Tailwind CSS 4, React Router, Radix UI
- **Backend:** Express 5, TypeScript, Prisma ORM, PostgreSQL, Supabase
- **Newsletter:** NodeMailer, Resend, Redis, BullMQ, ImprovMX
- **Auth:** Passport (JWT strategy), JWT cookies, bcryptjs password hashing
- **Validation:** express-validator
- **Frontends:** `client-User` (the public blog), `client-Admin` (posts, comments, newsletters and the About page)

## Acknowledgements

- **react-markdown** — parses Markdown into HTML elements
- **remark-gfm** — plugin for react-markdown that adds autolink literals, footnotes, strikethrough, tables, and task lists
- **rehype-raw** — parses raw strings into HTML
- **rehype-sanitize** — sanitizes raw HTML
- **rehype-highlight** — applies syntax highlighting to code via lowlight
- **MDXEditor** — powers the WYSIWYG text editor by converting plain strings into Markdown

## Project Structure

```
blog-shriyash/
├── client-Admin/
├── client-User/
└── server/
```

## Getting Started

```bash
npm install
npm run dev
```

This runs all three decoupled applications from the root `blog-shriyash` folder.

After pulling new changes, apply any database migrations:

```bash
cd server && npx prisma migrate deploy
```

### Prerequisites

- Node.js
- A PostgreSQL database (local or cloud)
- Redis (for the newsletter queue)
- Set `CLIENT_USER_URL` and `CLIENT_ADMIN_URL` in `server/.env` to match your local dev ports (e.g. `http://localhost:5173`, `http://localhost:5174`).
- `credentials: true` is required on **both** the server's `cors()` config and the frontend's fetch/axios calls (`credentials: "include"` / `withCredentials: true`), otherwise the `auth_token` cookie won't be sent or accepted.
- **Do not** ship a wide-open `origin: "*"` config to production — lock it down to your actual deployed client URLs before deploying.

## Design Choices

- **JWT over sessions:** I chose JWT-based auth instead of session-based auth (unlike my other project) to get hands-on experience with it. To keep it secure, the JWT is stored in a cookie with `httpOnly: true`, `sameSite: "lax"`, an expected algorithm of `["HS256"]`, and `secure: true` in production. Every signed-in request also checks that the account still exists, so a cookie for a deleted account stops working right away.

- **Different token lifetimes:** Members get a 7-day token, since frequent re-logins would be annoying for casual readers. Admins get a 2-day token — admin accounts (i.e., me) carry more privilege and are more costly if compromised, so I'm fine re-entering my password every two days.

- **Guests can comment and like:** I didn't want a sign-up form standing between a reader and a comment, so accounts are optional.
  - Comments ask guests for a name and email. The email is only visible to me in the CMS; the public API never sends it.
  - Likes ask for nothing. The browser makes a random id and keeps it, and the database allows one like per post per id.
  - To keep spam down: guest comments render as plain text (no links or images), a hidden form field catches bots, and each IP gets 5 comments and 30 likes every 10 minutes. Only requests that go through count, so fixing a typo doesn't use up the limit.
  - If a reader's login expires mid-visit, the server says so and clears the cookie, and the page switches them to the guest form instead of failing.

- **react-markdown over `dangerouslySetInnerHTML`:** react-markdown sanitizes input by default, which makes rendering user/markdown content much safer and simpler.

## Split Architecture

- I built two separate frontends: one for consuming content, and one CMS for managing it. The CMS is a WYSIWYG setup built on Markdown, and it also edits the About page and the newsletters.

- Monorepos can get messy, so I made sure files are segregated cleanly — each sub-app has its own `package.json`, `.env`, and `.gitignore`. If I ever wanted to split this into separate repos, the migration would be straightforward. Each part also runs in its own sandboxed environment, which keeps data and dependencies from leaking across apps.

- All client-side input is validated both in the UI and on the server (via express-validator). Anything written to the database goes through parameterized queries, so user input is never treated as executable code.

- The CMS shares its colors and article styles with the public site, so the editor's preview looks like the real post. The most interesting challenge was implementing a WYSIWYG text editor — I used the MDXEditor library, which turned out to be excellent and highly customizable (need a toolbar? It's a plugin away. Undo/redo? Same.). One snag: Markdown doesn't support underline natively, and I wanted that feature, so I had to write a small plugin to insert `<u></u>` tags manually. The flow ends up being: pull post content from the database → parse Markdown to a string → convert the string to HTML → sanitize the HTML → apply styles.

- I learned a lot building this — more than fits here. I'll go into a deeper dive on _&lt;Shriyash Uncompiled /&gt;_.

## License

ISC
