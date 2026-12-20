---
name: React Active Descendant Key Navigation
tags:
  - react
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

# React Active Descendant Key Navigation

A menu pattern that keeps DOM focus on the list while arrow keys change the active item. Use `aria-activedescendant` to expose the active item to assistive technology.

## How it works

Separate **DOM focus** from the **active item**.

The menu has `tabIndex={-1}`, so code can focus it without adding it to the Tab sequence. Items have no `tabIndex`. Focus stays on the menu while the active item changes.

Store the active item's ID in state. Derive its index from the current list when handling arrow keys. This keeps the same item active if the list is reordered.

This example starts with no active item, to match the Vue reference. Arrow Down selects the first item, then moves down the list. Arrow Up moves up the list. Navigation stops at the ends; it does not wrap.

Enter and Space call the action callback for the active item. With no active item, they do nothing. Pointer hover updates the same active state, and a click calls the same callback.

Each item needs a unique DOM ID. The menu's `aria-activedescendant` points to the active item's DOM ID. Use `data-active` for the visual highlight, not `aria-selected` or `aria-current`.

Prevent the default browser action only for keys that the menu handles. Leave Escape, Tab, and other keys unchanged so the browser or surrounding popover can handle them. Events can still propagate.

## Pattern

Mount a fresh menu for each opening. This clears active state without an effect that resets it after render.

```tsx
{open && (
  <ActionMenu
    label={menuLabel}
    items={items}
    onAction={handleAction}
  />
)}
```

Every item in this example is actionable. If the source list includes completed or disabled items, build an actionable list first and use that same list for rendering and navigation.

```tsx
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

interface MenuItem {
  id: string;
  label: string;
}

interface ActionMenuProps {
  label: string;
  items: MenuItem[];
  onAction: (item: MenuItem) => void;
}

export function ActionMenu({ label, items, onAction }: ActionMenuProps) {
  const idPrefix = useId();
  const menuRef = useRef<HTMLUListElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeItem = items.find((item) => item.id === activeId);
  const activeDomId = activeItem ? getItemId(activeItem) : undefined;

  function getItemId(item: MenuItem): string {
    return `${idPrefix}-${item.id}`;
  }

  useEffect(() => {
    menuRef.current?.focus();
  }, []);

  useEffect(() => {
    if (activeId !== null && !items.some((item) => item.id === activeId)) {
      setActiveId(null);
    }
  }, [activeId, items]);

  useEffect(() => {
    if (!activeDomId) return;

    const element = document.getElementById(activeDomId);
    if (element && menuRef.current?.contains(element)) {
      element.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [activeDomId, items]);

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>): void {
    if (!["ArrowUp", "ArrowDown", "Enter", " "].includes(event.key)) return;

    event.preventDefault();
    const index = items.findIndex((item) => item.id === activeId);

    switch (event.key) {
      case "ArrowUp": {
        const item = index > 0 ? items[index - 1] : undefined;
        if (item) setActiveId(item.id);
        return;
      }
      case "ArrowDown": {
        const item = items[index + 1];
        if (item) setActiveId(item.id);
        return;
      }
      case "Enter":
      case " ": {
        if (activeItem) onAction(activeItem);
        return;
      }
    }
  }

  return (
    <ul
      ref={menuRef}
      role="menu"
      aria-label={label}
      tabIndex={-1}
      aria-activedescendant={activeDomId}
      onKeyDown={handleKeyDown}
    >
      {items.map((item) => (
        <li
          key={item.id}
          id={getItemId(item)}
          role="menuitem"
          data-active={activeItem?.id === item.id}
          onMouseEnter={() => setActiveId(item.id)}
          onClick={() => onAction(item)}
        >
          {item.label}
        </li>
      ))}
    </ul>
  );
}
```

Style `[data-active='true']` to show the active item. DOM focus remains on the `<ul>`; it does not move to the `<li>`.

If the active item is removed, the example clears active state. The next Arrow Down selects the first item. Choose a different fallback if the menu needs to preserve a nearby position.

### Animation is optional

The keyboard pattern does not need an animation wrapper. A plain `<ul>` is enough.

If an exit animation keeps the menu mounted while closed, disable its key handler while closing and reset active state on the next opening. Do not assume the conditional-mount example still applies unchanged.

## Active descendant vs. roving tabindex

This is **active-descendant navigation**, not roving tabindex.

- **Active descendant:** DOM focus stays on the container. `aria-activedescendant` identifies the active item.
- **Roving tabindex:** DOM focus moves between items. The active item gets `tabIndex={0}`; the other items get `tabIndex={-1}`.

For a small action menu, roving tabindex or an existing accessible menu component can require less custom focus and scrolling code. Use active-descendant navigation when keeping focus on the container has a clear benefit.

## When you reuse it

- Use this pattern for a menu of actions, not a list of selectable values. A listbox needs different roles and selection behavior.
- Supply translated labels from the caller.
- Coordinate focus with the surrounding popover. This example supplies open focus. The popover or caller must supply close-focus restoration and handle Escape and Tab.
- Mount the menu when its items are ready. If you render a loading state first, focus the menu once the actual list mounts.
- Starting with no active item matches the Vue example, but conventional keyboard-opened menus usually start on the first item. Choose and test the opening behavior for your use case.
- Consider Home, End, and type-ahead support for longer menus.
- Test the real popover for keyboard opening, Escape, Tab, focus return, item removal, scrolling, and state reset on reopen. Include screen-reader checks.

### Reference

Related pattern: [Vue Active Descendant Key Navigation](vue-active-descendant-key-navigation.md).

Based on the keyboard approach in `AgentSetupTasks` in `~/code/n8n`:

- `packages/frontend/editor-ui/src/features/agents/components/AgentSetupTasks/AgentSetupTasks.vue`
- `packages/frontend/editor-ui/src/features/agents/__tests__/AgentSetupTasks.test.ts`

This is a generic React adaptation, not a copy of the task-specific component. It uses item IDs for active state and adds explicit scrolling.
