import { basename, sep } from "node:path"
import { Plugin } from "@opencode/plugin"

/**
 * Makes every project skill manual-only (load with `@skill-id`).
 * Options map a project directory name to the skill IDs that keep their own
 * frontmatter behaviour, for example `{ "n8n": ["create-n8n-pr"] }`.
 **/
export default Plugin.define({
  id: "enable-project-skills",
  async setup(ctx) {
    const roots = [ctx.location.project.directory, ctx.location.project.canonical].map((root) =>
      root.endsWith(sep) ? root : root + sep,
    )
    const allowed = readAllowed(ctx.options, basename(ctx.location.project.directory))

    await ctx.skill.transform((editor) => {
      editor
        .list()
        .filter((skill) => roots.some((root) => skill.path.startsWith(root)))
        .filter((skill) => !allowed.has(skill.id))
        .forEach((skill) => {
          editor.update(skill.id, (draft) => {
            draft.autoinvoke = false
          })
        })
    })
  },
})

function readAllowed(options: Record<string, unknown>, project: string): Set<string> {
  const value = options[project]
  if (!Array.isArray(value)) return new Set()
  return new Set(value.filter((id): id is string => typeof id === "string"))
}
