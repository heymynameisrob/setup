---
description: Checks to run before pushing to origin
---

Run the pre-push workflow, follow these steps sequentially unless instructed otherwise:
1. Load `code-review` skill and run review
2. Fix any valid findings the report returns.
3. Run `pnpm test:unit:changed` in background process.
4. If tests pass, load `create-n8n-pr` skill to create PR and push changes
5. If tests fail, stop process and report back to user the issues.
