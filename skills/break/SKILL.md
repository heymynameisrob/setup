---
name: break
description: Stress tests one design system component in Storybook. Renders it under every scenario that can reach it, screenshots each one with Playwright, reviews what visibly broke, and writes ranked findings to a temporary HTML report for the user to approve.
disable-model-invocation: true
---

# Break component

This skill takes one component, renders it in Storybook under every scenario
that can reach it in production, and takes a screenshot of each scenario. Then it
reports what visibly broke and how to fix it. The user decides which fixes to
apply.

The skill observes first and judges second. A finding is something that broke
in a screenshot. A predicted failure is not a finding.

## 1. Scope one component

Test one component for each run. If the request names a page or a group of
components, list the candidates and ask the user which one to test.

Write one sentence that tells what the component accepts, what it renders and
where it lives.

## 2. Find or create the default story

Find the component's `*.stories.ts` file and its default story. If no story
exists, create a default story that renders the component with typical args.
Do not change an existing story.

If the stories use a fixed `render` template, the args cannot change the
content. Then create a temporary args-driven story file next to the component,
for example `BreakHarness.tmp.stories.ts`. Its `setup` must `watch` any args
that it copies into a `ref`, or the args that you apply later do not show.

Get the story ID from `http://localhost:6006/index.json`. If Storybook does not
run, start it in the background with `pnpm --filter=@n8n/design-system dev`.
Do not open a browser window.

## 3. Infer the scenarios

Read the props, slots, states and data that the component renders. Walk
[scenarios.md](scenarios.md) against the component. Keep only the axes whose cue
matches. Add values that the props make worse, such as the longest real label
in the codebase.

Before you continue, write one line for each scenario. Then write one line that
names each dropped axis and why you dropped it.

Express each scenario as story args (JSON). Write the scenarios to
`/tmp/break-<component>/scenarios.json` as `[{ "name": "...", "args": {...}, "width": "320px" }]`.
`width` is optional and sets a fixed container width.

## 4. Screenshot every scenario

Write a temporary script at
`packages/quality/testing/playwright/break-<component>.tmp.mjs`. That package
provides `@playwright/test`. Run it with `node` from that folder. Do not run
browser code in a code sandbox: it has no Node, file system or network.

If Chromium is missing, run `pnpm exec playwright install chromium` from the
same folder.

The script must:

- Open one browser and one page. Run the scenarios one after another. Parallel
  browsers overload the Storybook dev server and capture only spinners.
- For each scenario, load
  `iframe.html?id=<story-id>&viewMode=story`, then apply the args through the
  preview channel:
  `window.__STORYBOOK_PREVIEW__.channel.emit('updateStoryArgs', { storyId, updatedArgs })`.
  This keeps the story file unchanged. Reset the args between scenarios by
  reloading the page.
- Apply `width` by setting the width of `#storybook-root`.
- Open overlay components (menus, popovers, tooltips, selects) by clicking or
  hovering the trigger. `defaultOpen` is not reliable in Storybook.
- Wait for the content to settle, then screenshot only the component: the
  bounding box of the root element plus any open overlay. Use `clip` or
  `locator.screenshot()`, not the full viewport.
- Save each image to `/tmp/break-<component>/<index>-<slug>.png`.

## 5. Observe

Read every screenshot once. For each scenario, write what visibly broke, for
example "Placeholder is cut mid-letter with no ellipsis". Do not write opinions
such as "spacing feels tight". If a screenshot does not show the content it was
given, the harness is broken, not the component. Fix the script and run it
again once.

## 7. Report and stop

Do not print the findings table in the chat. Write the report as a temporary
HTML page at `/tmp/break-<component>/report.html`. Use codemode to build the
page and the `write` tool to save it. The page uses relative `<img src>` paths
to the screenshots in the same folder.

The page must contain:

- A title with the component name, the number of scenarios and the number of
  breaks.
- **Breaks**, with the highest score first. Show one card for each break, with
  the scenario, a colored score, what you observed, the rule, the fix and the
  screenshot.
- **Did not break**, a grid of the other scenarios with their screenshots.
  Add a short note where you saw something that you did not score.
- **Check by hand**: dark theme, browser zoom at 200%, reduced motion, and
  Tab and arrow keys through the component. The skill does not test focus or
  hover.

Open the page with `open /tmp/break-<component>/report.html`. In the chat,
return only the link `file:///tmp/break-<component>/report.html`, the number
of breaks, and one line for the highest-scored break.

Do not fix anything. Ask the user which fixes to apply. In the same message,
list the harness files (the temporary script, any temporary harness story, and
`/tmp/break-<component>/`) and ask if the user wants to delete them now. If
the user says yes, do step 9 at once. The report is deleted with them.

## 8. Apply approved fixes

Apply only the fixes that the user approves. Run the script again for the
affected scenarios and confirm the break is gone.

If the user asks, save each broken scenario as its own story in the
component's `*.stories.ts` file. Put the open step for overlays in the story's
`play` function, so the story opens itself.

## 9. Clean up

Delete the temporary script, any temporary harness story, and
`/tmp/break-<component>/` (this also deletes the report). Run `git status` and
make sure no harness file stays. Keep the stories that the user asked to save.

## Common mistakes

| Mistake | Fix |
| --- | --- |
| The screenshots show a closed menu | Click the trigger in the script. Do not rely on `defaultOpen`. |
| The screenshots show only a spinner | Run one browser in sequence. Wait for the story root. |
| Most of the screenshot is empty page | Clip to the component and its overlay. |
| `ui-review` reports issues in unrelated code | Give it the observed breaks, not a diff. |
| A finding has no screenshot | Remove it. It is a prediction, not a finding. |
