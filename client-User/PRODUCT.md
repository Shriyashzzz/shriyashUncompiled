# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, weighted equally by the owner:
- **Other developers and learners** who come to read posts on backend work, emulation hacks and side projects.
- **Recruiters and hiring managers** who use the blog as evidence of skill; their key action is reaching the Hire / contact section.
- **Friends and casual visitors** who come for the personality and humor.

## Product Purpose

"Shriyash Uncompiled!" is the personal dev blog of Shriyash, a full-stack developer and CS student. It publishes posts (markdown, code blocks), lets signed-in readers comment and "love" posts, runs a newsletter ("Get Mail!"), and carries a hire-me pitch. Success: a first-time visitor immediately recognises it as a **blog** (not a portal or a product), reads a post, and either subscribes, comments, or contacts Shriyash.

## Positioning

A one-person dev blog whose humor and nostalgic web personality are part of the content, written by someone who is "still compiling" (learning in public).

## Operating Context

- client-User (this app): public reader site. client-Admin: the owner's CMS for posts, newsletters, About page, comment moderation. server: API.
- Routes: home (latest posts + archive + sidebar), post view, about (with #hire), feedback, login, sign up.

## Capabilities and Constraints

- Real data: posts with view counts, loves and comments; site totals (reads, loves, comments); most-read and most-loved lists; paginated archive ("Load more").
- Light and dark themes ("Day mode" / "After hours" toggle) must both work.
- Search over posts exists in the header.
- Hire blurbs and About text come from the CMS.

## Brand Commitments

- Name **"Shriyash Uncompiled!"** stays.
- A **retro web look is required**; the specific retro era/style is open.
- Must keep: joke widgets (build horoscope, rubber-duck site stats), the dark-mode toggle, the Hire panel, and the Get Mail! newsletter signup.
- Voice: self-deprecating, playful developer humor ("New posts go up whenever the code compiles").

## Evidence on Hand

- Author photo: `src/assets/icons/authorIcon.jpg`.
- Real post content and stats from the API. No testimonials, employers, or client logos exist; do not fabricate them.
- "BUGS FIXED / BUGS CREATED / HOURS OF SLEEP" stats are openly fake jokes and labelled as such.

## Product Principles

1. It must read as a blog at first glance: posts, dates and the author come first.
2. Retro is the costume, not a barrier: reading and contacting stay effortless.
3. Personality is content: jokes stay, but never above the posts.
4. Honest numbers: real stats are real, jokes are labelled as jokes.
