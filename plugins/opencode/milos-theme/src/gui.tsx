import { Plugin, Theme } from "@opencode/plugin/gui"
import milos from "./milos.json"

export default Plugin.define({
  setup(ctx) {
    ctx.add(Theme, milos)
  },
})
