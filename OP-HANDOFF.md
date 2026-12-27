# VAN Systems — OP Handoff · index

**This file is an index. Do not append session entries here.**

## Start here (updated 28 Sept 2026)

| If you are working on | Read, in this order |
|---|---|
| Anything | `CLAUDE.md` (§0 to §3.0), then `README.md` |
| **O2S** | `apps/o2s/OP-HANDOFF-O2S.md` → the last "RESUME HERE" block (26 Sept) |
| **C2M** | `apps/c2m/OP-HANDOFF-C2M.md` → its last entry |
| **PD** | removed 17 Oct 2026; C2L replaces it (its log is in git history) |
| **PLATFORM** (launcher, sign-in, People and access, roles, Nigehbaan joining) | `OP-HANDOFF-PLATFORM.md` → the last entry (27 Dec 2026, "SESSION CLOSE. RESUME HERE"), then `docs/PLATFORM-DESIGN.md`, `docs/ACCESS-MODEL.md` and `docs/PLATFORM-RESEARCH-2026-12-27.md` |

**1 Oct 2026:** the repo is the platform. Each app's log now lives in that
app's folder (names unchanged); the platform's log stays at the root and was
renamed from `OP-HANDOFF-SHARED.md` to `OP-HANDOFF-PLATFORM.md`. A session that
still has an old path in mind must use the paths above. Never recreate
`OP-HANDOFF-O2S.md` or `OP-HANDOFF-PD.md` at the root, or any `-SHARED.md`.

The handoff log was one 400 KB file that every module appended to. On
23 September 2026 the same entry was lost three times in one day: a session read
the file, worked for a while, then wrote back a whole-file rebuild from its now
stale copy, silently deleting everything another session had appended in
between. It was split per module the same day.

| Module | File | What belongs in it |
|---|---|---|
| **O2S** | `apps/o2s/OP-HANDOFF-O2S.md` | Order-to-Ship — `apps/o2s/` |
| **C2M** | `apps/c2m/OP-HANDOFF-C2M.md` | Cost to Margin — `apps/c2m/` |
| **PD** | (removed 17 Oct 2026) | Product Development — deleted; C2L replaces it |
| **Platform** | `OP-HANDOFF-PLATFORM.md` | The platform itself (the repo root), and genuinely cross-app work |

`docs/OP-HANDOFF-ARCHIVE-2026-09-23.md` is the original file, byte for byte, kept so
the split is reversible. Nothing in it was edited, reworded or dropped; every one
of its 74 entries and 12 preamble notes landed in exactly one of the three files
above, in its original order. The archive can be deleted once Tahir is satisfied.

---

## The rule

**One file per module.** Write to your module's file and no other. The repo
already says never edit two modules in one change; one shared log contradicted
that, so it is gone.

**Never rewrite a handoff file from a copy you have been holding.** That single
mistake caused every loss on 23 September. A whole-file write built on a stale
read deletes whatever arrived in the meantime, and neither session notices.

Before every write:

1. **Re-read the file from disk immediately before writing.** Not a copy read
   earlier in the session, however few minutes ago.
2. **Append only.** New entries go at the end. Never regenerate the file.
3. **Assert your new text begins with the exact bytes you just read.** If it
   does not, stop and re-read — something changed under you.
4. **Read it back afterwards** and confirm the previous last heading and your
   new heading are both present.

A correction to an old entry is a single exact string replacement on freshly
read content, with the target asserted to occur exactly once. **Never delete an
entry.** Corrections are appended and cross-referenced.

If you find an entry missing that you wrote earlier in the session, do not
simply re-append it: re-read the file first and splice your entry back in
without disturbing anything written since, or you will do to someone else
exactly what was done to you.

---

## What each entry should say

Module worked in · files changed · pushed or not pushed · what is next.
That file, not Claude's memory, is the continuity between sessions.
