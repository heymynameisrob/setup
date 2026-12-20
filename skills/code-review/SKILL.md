---
name: code-review
description: >
  Review the changes since a fixed point (commit, branch, tag, or merge-base) against project rules and best practice standards. Use when the user wants to review a branch, a PR, work-in-progress changes, or asks to "review since X".
disable-model-invocation: true
---

Perform deep code review using parrallel sub-agents.

## Review agents

- **Correctness**: Review for bugs, correctness, and best practices. Use `vue-best-practices` and `ts-anti-slop` skill.
- **Quality**: Review for good code design, clarity, and reduced complexity. Use `references/code-smells.md` and `references/complexity.md`.
- **UI & Accessibility**: Review UI changes. Use `ui-review` skill.
- **Tests**: Review tests for correct assertions, good test design, or any stale tests that need updating. Use `references/tests.md`.

## Scoring

- **0-25**: Likely false positive or not an issue
- **26-50**: Minor nitpick not explicitly in rules
- **51-75**: Valid but low-impact or existing issue
- **76-90**: Important issue requiring attention
- **91-100**: Critical bug or serious rules violation

**Only report issues with confidence ≥ 80**

## Report 

When producing a report, use this template for each issue:
```markdown
### Title of issue
_Clear description of issue with details of how it breaks the rule. Give example case or scenario, including a step-by-step repro if appropriate. Include what rule it broke._

_File-path and line-numbers of where the issue is specifically_

Fix: _A concrete suggestion that fixes the issue_
```

Group issues by severity (Important: 90-100, Nit: 80-89)

## Workflow

Always follow this workflow in sequential steps: 
1. **Get diff**: Only use local commits, not commits that have been pushed to origin. Any unstaged changes should be commited first. Do not pass in PR description, conversation history, or explanation of changes.
2. **Review**: Start sub-agents for each of the above [Review Agents](#review-agents). Use `reviewer` sub-agent for each of these.
5. **Check**: Collect each sub-agents findings and score each one following (Scoring)[#scoring] rubric.
6. **Report**: Finally, output a [report](#report) to the user.
