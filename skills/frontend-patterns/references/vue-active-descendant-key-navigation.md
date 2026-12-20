---
name: Vue Active Descendant Key Navigation
tags:
  - vue
  - keyboard-navigation
  - key-events
  - menu-keydown
  - aria-activedescendant
  - active-descendant
  - focus-management
  - arrow-keys
  - menu
  - accessibility
  - popover
  - dropdown-menu
---

# Vue Key Navigation

A menu pattern that keeps DOM focus on the list while arrow keys change the active item. Use `aria-activedescendant` to expose the active item to assistive technology.

## How it works

Separate **DOM focus** from the **active item**.

The menu has `tabindex="-1"`, so code can focus it without adding it to the Tab sequence. Items have no `tabindex`. Focus stays on the menu while the active item changes.

Use an index to track the active item. Start at `-1` so no item has an active highlight when the menu opens. Arrow Down selects the first item, then moves down the list. Arrow Up moves up the list. Navigation stops at the ends; it does not wrap.

Enter and Space emit an action for the active item. With no active item, they do nothing. Pointer hover updates the same active state, and a click emits the same action.

Each item needs a unique DOM ID. The menu's `aria-activedescendant` points to the active item's ID. Use `data-active` for the visual highlight, not `aria-selected` or `aria-current`.

Prevent the default browser action only for keys that the menu handles. Leave Escape, Tab, and other keys unchanged so the browser or surrounding popover can handle them. Events can still propagate.

## Pattern

This example assumes that every item is actionable. If the source list includes completed or disabled items, build an actionable list first and use that same list for rendering and navigation.

```vue
<script setup lang="ts">
import { nextTick, ref, useId, useTemplateRef, watch } from "vue";

interface MenuItem {
  id: string;
  label: string;
}

const props = defineProps<{
  open: boolean;
  label: string;
  items: MenuItem[];
}>();

const emit = defineEmits<{
  action: [item: MenuItem];
}>();

const idPrefix = useId();
const menuRef = useTemplateRef<HTMLUListElement>("menu");
const activeIndex = ref(-1);

function getItemId(item: MenuItem): string {
  return `${idPrefix}-${item.id}`;
}

function getActiveItemId(): string | undefined {
  const item = props.items[activeIndex.value];
  return item ? getItemId(item) : undefined;
}

function setActiveItem(item: MenuItem): void {
  activeIndex.value = props.items.findIndex(
    (candidate) => candidate.id === item.id,
  );
}

function handleKeydown(event: KeyboardEvent): void {
  if (!props.open) return;
  if (!["ArrowUp", "ArrowDown", "Enter", " "].includes(event.key)) return;

  event.preventDefault();

  switch (event.key) {
    case "ArrowUp":
      if (activeIndex.value > 0) activeIndex.value -= 1;
      return;
    case "ArrowDown":
      if (activeIndex.value < props.items.length - 1) activeIndex.value += 1;
      return;
    case "Enter":
    case " ": {
      const item = props.items[activeIndex.value];
      if (item) emit("action", item);
      return;
    }
  }
}

watch(
  () => props.open,
  async (open) => {
    activeIndex.value = -1;
    if (!open) return;

    await nextTick();
    if (props.open) menuRef.value?.focus();
  },
  { immediate: true },
);
</script>

<template>
  <ul
    v-if="open"
    ref="menu"
    role="menu"
    :aria-label="label"
    tabindex="-1"
    :aria-activedescendant="getActiveItemId()"
    @keydown="handleKeydown"
  >
    <li
      v-for="(item, index) in items"
      :id="getItemId(item)"
      :key="item.id"
      role="menuitem"
      :data-active="activeIndex === index"
      @mouseenter="setActiveItem(item)"
      @click="emit('action', item)"
    >
      {{ item.label }}
    </li>
  </ul>
</template>
```

Style `[data-active='true']` to show the active item. DOM focus remains on the `<ul>`; it does not move to the `<li>`.

### TransitionGroup is optional

The keyboard pattern does not need `TransitionGroup`. A plain `<ul>` is enough.

Use `<TransitionGroup tag="ul">` only when items need move, enter, or leave animations. Keep the menu attributes and keydown handler on that element, and keep stable item keys.

A template ref to `TransitionGroup` refers to a component instance rather than directly to the `<ul>`. In `AgentSetupTasks`, the code reads the instance's `$el`, checks that it is an `HTMLElement`, then calls `focus()`.

## When you reuse it

- Use this pattern for a menu of actions, not a list of selectable values. A listbox needs different roles and selection behavior.
- If items load after the menu opens, focus the menu once the list is ready. Wait for `nextTick()` before accessing the rendered element.
- Coordinate focus with the surrounding popover. If you disable its automatic focus, supply both open focus and close-focus restoration.
- If items can change while the menu is open, consider tracking the active item by ID instead of index. An index can point to a different item after removal or reordering.
- For a scrollable menu, scroll the active item into view. Keeping focus on the list does not do this for you.
- Consider Home and End support for longer menus.
- Test the real popover for Escape, Tab, focus return, and state reset on reopen. A popover mock cannot verify these behaviors.

### Reference

Based on `AgentSetupTasks` in `~/code/n8n`:

- `packages/frontend/editor-ui/src/features/agents/components/AgentSetupTasks/AgentSetupTasks.vue`
- `packages/frontend/editor-ui/src/features/agents/__tests__/AgentSetupTasks.test.ts`
- `packages/frontend/@n8n/design-system/src/components/N8nPopover/Popover.vue`

The example uses generic item names and a plain list. It illustrates the keyboard pattern rather than copying the task-specific component.
