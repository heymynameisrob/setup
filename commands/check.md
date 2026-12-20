---
description: Run type checks, lint, and tests in parallel
argument-hint: "[path...]"
---

Run type checks, lint, and tests in parallel sub-agents for this scope: `${ARGUMENTS:-changed files}`.

## Rules

- Do not install dependencies.
- Default to both staged and unstaged files unless path or instruction (e.g branch diff) is specified
- Select the scope:
  - If one or more paths are supplied, use only those files or directories. Resolve each path from the current working directory. Report invalid paths and stop.
  - If no path is supplied, use added, copied, modified, renamed, and untracked files in the current Git worktree. Include staged and unstaged changes. Ignore deleted files.
  - If there are no applicable files, report that there is nothing to check and stop.
- Keep their output separate. Capture each exit status even when another command fails. Do not stop the other commands after one command fails.
- Do not change source files or apply automatic fixes. Remove temporary output files that you create.

Finish with a concise Markdown report:

## Check summary

For each failure, add a section with:

- The file and line when available
- The package, test, or rule that failed
- A short plain-language explanation of why it failed
- The most useful error text, without unrelated command output

If a check cannot run, explain what is missing. If all checks pass, say so in one sentence.
