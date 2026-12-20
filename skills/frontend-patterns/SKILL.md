---
name: frontend-patterns
description: >
  Frontend composition patterns that scale. Use when refactoring components in React/Vue/Astro. 
  Triggers when working on frontend components, researching approaches, or implementing features.
disable-model-invocation: true
---

# Frontend Patterns

## Categories

| Category | Prefix   |
| -------- | -------- |
| React    | `react-` |
| Vue      | `vue-`   |
| TS       | `ts-`    |
| Astro    | `astro-` |

## Patterns

- **React Freeze**: A React trick to fix content shift on exit animations. Great for popover menus. `references/react-freeze.md`
- **Vue Active Descedant**: Keep DOM focus on list with pseudo-focus via aria-activedescendant and data attrs. Similar to roving focus. `references/vue-active-descendant-key-navigation.md`
