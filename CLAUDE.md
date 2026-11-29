# Project notes for Claude

- The owner (Adam) wants Claude to drive this product with minimal owner attention.
- **Always read and keep `docs/OWNER-TODO.md` current**: it is the single list of things only the owner can do (decisions, accounts/API keys, content). Add new owner asks there instead of only mentioning them in chat; tick items off when the owner reports them done.
- Status, market research and roadmap: `docs/business-status-and-roadmap.md`.
- Never ask the owner to paste secrets in chat; use the environment credential form or deploy-host env vars.
- Public-facing copy rules: identity "Adam" (no surname), company 詔雲科技 / aixmoment (統編 60637873), no fabricated clients/numbers (use `{{待補}}`), one call-to-action per section, avoid hype words (賦能、打造、解鎖、顛覆、助力、引爆、神器、躺賺…).
- Verify UI changes by actually running `next dev` and taking screenshots, not only unit tests (an edge-runtime import bug once shipped past green tests).
