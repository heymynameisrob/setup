---
description: Get PR comments and resolve them
---

Fetch all comments on a PR by `n8n-devhub` and assigned reviewers on the PR, ignore others. Group by important or nit.

Kickoff @reviewer sub-agent to check if findings are valid. 

Fix any valid issues and create a commit for each fix

Ignore any invalid, and respond on the PR with a comment why they are invalid.

PR: $@
