# Roadmap — Detailed Subtasks

Each phase is broken into numbered subtasks (e.g. **3.7**). Every subtask lists:

- **Files** — what you'll create or change
- **Steps** — what to do, in order
- **Done when** — how you know it's finished

Work through the subtasks in order, and commit after each one (or every two).

| Phase | File | Subtasks | Estimate |
|-------|------|----------|----------|
| 0 | [Setup](phase-0-setup.md) | 0.1 – 0.7 | 1 day |
| 1 | [Backend Foundation](phase-1-backend-foundation.md) | 1.1 – 1.7 | 2 days |
| 2 | [Authentication](phase-2-authentication.md) | 2.1 – 2.18 | 3 days |
| 3 | [Posts CRUD](phase-3-posts-crud.md) | 3.1 – 3.24 | 5 days |
| 4 | [Comments, Categories, Profiles](phase-4-comments-categories-profiles.md) — **MVP** | 4.1 – 4.14 | 4 days |
| 5 | [Media & Search](phase-5-media-and-search.md) | 5.1 – 5.10 | 4 days |
| 6 | [Engagement](phase-6-engagement.md) | 6.1 – 6.10 | 4 days |
| 7 | [Admin Panel](phase-7-admin.md) | 7.1 – 7.10 | 4 days |
| 8 | [Quality & Polish](phase-8-quality-and-polish.md) | 8.1 – 8.15 | 4 days |
| 9 | [Deployment](phase-9-deployment.md) | 9.1 – 9.11 | 2–3 days |

## Dependencies

```
0 → 1 → 2 → 3 → 4 (MVP) ─┬─→ 5 ─┐
                          ├─→ 6 ─┼─→ 8 → 9
                          └─→ 7 ─┘
```

Phases 5, 6 and 7 don't depend on each other, so you can do them in any order. You can deploy (Phase 9) right after the MVP and redeploy as you add features.

## Tracking Progress

Turn the subtask headings into checkboxes as you go, or copy them into GitHub Issues or a GitHub Project board (one issue per subtask, one milestone per phase).
