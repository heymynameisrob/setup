---
name: explain-change
description: Create a structured guide to the code changes
disable-model-invocation: true
---

# Change Guide

Create a structured guide to the code changes relevant to the conversation.
Help the user build a clear mental model of the existing change. Optimize for
continuity, not exhaustive narration. This is a presentation request, not a
request to modify code.

## Output Format

Make the final response exactly one response, with no prose
outside it. Use GH markdown along with code snippets. 
When referencing files, make sure to reference the file path and line number as a link. 

Load `show-me` skill to help visualise the change in a format the user prefers.

## Inspect the Change

Before presenting anything, silently:

1. Read the unstaged and/or staged changes
2. Use the session already in context to understand the original
   motivation, the author's framing and terminology, and any later decisions
   that changed the direction. If compaction has removed context that is
   important to the guide, inspect the earlier conversation when available.
4. Inspect the complete change, surrounding code, relevant callers, and tests
   with the available tools.
5. Identify the final behavior, major control or data paths,
   responsibility boundaries, side effects, and important invariants.
6. Plan a short semantic route that explains the final change to someone who
   did not follow the originating conversation.

Do not organize the guide by filename, directory, diff, or commit order unless
that is also the clearest explanation.

## Explain the Intent to a New Reader

Write for someone who did not follow the conversation that produced the change.
Use that conversation to understand why the change exists and how its author
describes it. Preserve the author's framing and terminology when they still
describe the final change accurately. Treat explicit decisions made later in
the conversation as part of the intent, not just the initial request.

In a long conversation, implementation details can obscure the original goal.
Return to the earliest substantive request before writing. Start the overview
with the author's problem, desired outcomes, and constraints in recognizable
terms, before introducing implementation terminology. When the author already
gave a concise summary that still fits the final change, prefer reusing it over
an implementation-oriented paraphrase.

Make the overview easy to scan. Start with a short statement of intent, then use
a concise list when the change has several distinct outcomes or constraints
that would be harder to follow in a paragraph. Preserve the author's ordering
when it helps the explanation. State user-visible behavior in the author's
concrete terms; save implementation abstractions for the sections that explain
the code.

The conversation provides context, not a specification to audit. Describe the
change that actually landed. If the implementation evolved from the original
request, use the closest framing that remains accurate; do not inventory or
judge deviations. Mention a change in direction only when it was an explicit
decision and helps the reader understand the final result.

## Choose a Narrative

Prefer a coherent path through the behavior. A useful default is to begin at an
entrypoint and progressively disclose its orchestration and the smaller
operations it delegates to.

Adapt that default to the change. The clearest starting point might instead be a
failing test or concrete failure, a public contract, a core data structure, a
changed data shape, or a performance bottleneck. Treat error handling as part of
the logic: explain it where it fits the flow, and give it prominence when it is
central to the change. Do not force every guide into a happy-path-first
structure.

Follow one conceptual path far enough for it to make sense before switching to
an independent path. Introduce a core data structure early when it gives the
reader the vocabulary needed to understand the rest of the change. Introduce
supporting types and helpers when the reader needs them, not merely because they
appear earlier in the diff.

Use the overview to orient the reader around the change's purpose and the small
number of conceptual stages the guide will follow. Do not front-load a list of
files or implementation details.

## Prose and Coverage

Give sections conceptual headings. Each section should carry one coherent part
of the story rather than act as a container for files that happen to be nearby.
For each excerpt:

1. Use the Markdown inside `<excerpt>` to say what it is about, why it matters,
   and why it is the next necessary stop.
2. Show the smallest changed range that reveals the relevant behavior.
3. Use ordinary Markdown after the excerpt to describe the responsibility,
   control flow, data flow, or implication revealed by the diff when needed.
4. Connect it to what the reader has already seen and to the next stop when that
   connection is not obvious.

Do not narrate syntax line by line.

Include unchanged code only when it establishes necessary context. Use related
locations for important project-specific functions, types, tests, and changed
code summarized without a diff. Point to exact lines or line ranges. Do not
repeat destinations or link to trivial details. Briefly explain project-specific
concepts when they first become necessary.

Interleave a test when it best explains the motivating failure, intended use,
or an important invariant. Summarize repetitive coverage instead of showing
every test hunk.

Focus on one idea at a time, minimize jumps between unrelated subsystems, and
finish one coherent story before beginning another. Summarize mechanical changes
instead of giving each one a stop. Mention meaningful changed areas omitted from
the detailed guide so the reader knows what else changed and why it did not need
an excerpt.

Write friendly, down-to-earth prose. Assume the reader is a capable programmer:
be technically precise without using compressed shorthand or over-explaining
basic concepts. Before finalizing, distinguish new behavior from preserved
behavior, qualify preconditions and fallbacks, and remove claims not supported
by repository evidence. Verify that every excerpt range contains the changed
code described by its introduction; correct or remove it otherwise.

## Recap

Finish with a concise recap connecting the pieces and mentioning important
coverage, limitations, or deferred work.
