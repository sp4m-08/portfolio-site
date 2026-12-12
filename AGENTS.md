---
description: Repository commit formatting rule for Conventional Commits on GitHub pushes.
---

# Git Commit Convention

Always use **Conventional Commits** (`<type>[optional scope]: <description>`) whenever creating git commits or pushing changes to GitHub.

## Format Rules
- **Types:** `feat`, `fix`, `perf`, `refactor`, `style`, `test`, `docs`, `build`, `ci`, `chore`, `revert`
- **Subject line:** Imperative mood, lowercase after the colon, no trailing period, `<= 72` characters (e.g., `perf(webgl): reduce mobile particle count in LunarGravityScene`).
- **Breaking changes:** Append `!` after the type/scope (`feat!: ...`) or include a `BREAKING CHANGE:` footer.
- **Body (multi-file commits):** Leave one blank line after the subject and add concise bullet points explaining the what and why.
- **Verification before push:** Check `git status --short` before committing so unintended or scratch files are never staged.

## Auto-Commit & Push Workflow
- **Commit and push after every completed change:** Do not pause to ask whether to commit or push once edits are finished.
- **Gate on verification:** Run required checks (lint, build, tests) and verify `git status --short` is free of scratch or unintended files before committing with Conventional Commits and pushing to the remote branch.
- **Safety exceptions:** Never force-push (`git push --force`), push failing tests/builds, or push secrets/env files (`.env*`).
