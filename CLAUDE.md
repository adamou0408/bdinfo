# Project notes for Claude

- The owner (Adam) wants Claude to drive this product with minimal owner attention.
- **Always read and keep `docs/OWNER-TODO.md` current**: it is the single list of things only the owner can do (decisions, accounts/API keys, content). Add new owner asks there instead of only mentioning them in chat; tick items off when the owner reports them done.
- Status, market research and roadmap: `docs/business-status-and-roadmap.md`.
- Never ask the owner to paste secrets in chat; use the environment credential form or deploy-host env vars.
- Public-facing copy rules: identity "Adam" (no surname), company 詔雲科技 / aixmoment (統編 60637873), no fabricated clients/numbers (use `{{待補}}`), one call-to-action per section, avoid hype words (賦能、打造、解鎖、顛覆、助力、引爆、神器、躺賺…).
- Verify UI changes by actually running `next dev` and taking screenshots, not only unit tests (an edge-runtime import bug once shipped past green tests).
- **Flywheel and sessions**: the goal, flywheel loop and check-list are in `docs/flywheel/GOAL.md`. Sessions have parent/child roles (see `docs/flywheel/handoff-protocol.md`); register every session in `docs/flywheel/sessions.md`, and hand off to a new main session when context passes ~600k tokens. Track online resources (hosts, domains, key names, costs) in `docs/flywheel/resources.md`.
- Ask the owner decisions with multiple-choice questions (≤4 at a time, recommendation first); decide small things yourself. Review suggestions with first principles and the five-step method (question → delete → simplify → accelerate → automate).
- Reply to the owner in 繁體中文.
- Every owner task must be directly executable: exact URL, which button, what to type, how long it takes. Prefer doing the flow yourself in the built-in browser (Claude desktop app) and only hand the owner the steps that need them (passwords, 2FA, payment). This cloud session can use that browser only once it is linked to the owner's computer (Remote Control folder → `request_computer_folder`).
