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
