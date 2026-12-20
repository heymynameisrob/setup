---
name: ts-anti-slop
description: TypeScript rules that prevent weak types, unsafe casts, and sloppy patterns. Based on the anti-slop oxlint rules. Use when writing, reviewing, or refactoring .ts files.
---

# TypeScript anti-slop

## Types and boundaries

- **no-unknown-parameters**: Do not type a parameter as `unknown` (except `cause` and type-guard subjects). Parse input at the I/O boundary and accept a named domain type.
- **no-unknown-returns**: Do not return `unknown` or `Promise<unknown>`. Parse the value and return a named domain type.
- **no-unknown-type-aliases**: Do not hide `unknown` behind a type alias. Keep `unknown` visible at the parsing boundary.
- **no-object-parameters**: Do not use the broad `object` type for parameters. Accept a named owner type.
- **no-unsafe-dictionary-type**: Do not use dictionaries whose values are `unknown`, `any`, `object`, or `{}`. Use a value type that comes from the owner or a schema.
- **no-runtime-typeof**: Do not use `typeof` checks to narrow values. Decode external values into domain types at the I/O boundary, then branch on the domain value.
- **no-known-value-widening**: Do not give a known value a broad explicit type that loses information. Keep inference, use `satisfies`, or use a named type.

## Type assertions

- **require-safety-comment-for-type-assertion**: Every `as` assertion (except `as const`) needs a `SAFETY:` comment immediately before it. The comment states the invariant that makes the cast correct.
- **no-chained-type-assertions**: Do not chain assertions such as `x as unknown as T`. Keep the original precise type, or parse the input at its boundary.
- **no-widen-then-assert**: Do not widen a value and then assert it back to a narrower type. Keep the precise type from initialization to use.

## Runtime patterns

- **no-array-filter-map**: Do not chain `.filter().map()` or `.map().filter()` on arrays. Use iterator helpers (`.values().filter().map().toArray()`), `flatMap`, or one loop.
- **no-reduce-accumulator-copy**: Do not copy the accumulator in each `reduce` step (spread, `Object.assign`, `Array.from`). This gives quadratic work; mutate a local accumulator instead.
- **no-conditional-empty-object-spread**: Do not use `...(cond ? { a } : {})` to omit fields. Build the object in separate statements and add the property only when it is present.
- **no-reflect-apply**: Do not use `Reflect.apply`. Call typed functions directly, or put dynamic dispatch behind an interface.
- **no-reflect-get**: Do not use `Reflect.get`. Use typed property access after you parse dynamic input into a domain type.

## Naming, tests, and style

- **no-shape-in-symbol-names**: Do not use "shape" in symbol names. Name symbols for their domain role, not for their structure.
- **no-module-mocking**: Do not use `vi.mock` or `jest.mock`. Replace dependencies through real interfaces, dependency injection, or test implementations.
- **require-readable-spacing**: Put blank lines after imports, around top-level statements, and around functions, classes, interfaces, and types. Group related single-line statements together.
