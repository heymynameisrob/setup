---
name: typescript-best-practices
description: TypeScript best practices. Use when reading or editing any .ts or .tsx file.
---

# TypeScript best practices

- **Discriminated unions**: Model variants with a `kind` literal discriminant so impossible states cannot be represented. Do not use bags of optional fields.
- **Branded types**: Brand primitives with `& { readonly __brand: "X" }` so they cannot be mixed up. Validate once at the boundary.
- **Constructive modeling**: Build the type so an illegal value cannot be constructed. Use `[T, ...T[]]` for non-empty lists, `[T, T][]` for pairs, and `start` plus `duration` for a range. Do not substitute a runtime guard for a type that can express the constraint.
- **Simplest total type**: Keep `T[]` while every operation on it stays total. Strengthen to `NonEmpty<T>` only where the loose type forces `!`, a cast, or a "should never happen" throw.
- **`unknown` over `any`**: External, unparsed data is `unknown`. Do not use `any` to bypass validation.
- **Schemas before guards**: Before writing a property-by-property type guard, use the repository's runtime schema library and infer the type from the schema, such as `z.infer`.
- **No `as` casts**: Avoid type assertions. Assert only when validation or a specific invariant proves the type. Do not chain assertions such as `as unknown as T`; `as const` is allowed.
- **Assertion evidence**: Put a specific `/** SAFETY: ... */` comment immediately before each necessary non-const assertion. State the invariant that makes it safe, not just the intended type.
- **Narrowing hierarchy**: Prefer a discriminant switch, then `in`, then `typeof`/`instanceof`, then a verified type guard. Do not use assertions as a substitute for narrowing. Parse external data with a schema instead of scattered runtime `typeof` checks; existence probes such as `typeof document === "undefined"` are allowed.
- **Type guards**: Verify the claim. A false guard hides an unsafe assertion behind a name that says it is safe. Name guards `isX` or `hasX`. Call boundary guards on unparsed data, not on values that already have the domain type.
- **Exhaustiveness**: Use inline `const _exhaustive: never = x;` in default arms so the compiler reports a new variant that is not handled.
- **`satisfies` over `as`**: Check a value's contract without discarding its inferred keys and literal types.
- **Boundary validation**: Parse incoming data into a named domain type. Broad records stop at that parse. Trust types inside. See the **boundary-discipline** principle skill.
- **Precise function contracts**: Use domain types for internal inputs and returns. Do not accept bare `object` or return `unknown`, `Promise<unknown>`, or `PromiseLike<unknown>`. Keep `unknown` inputs at parsing boundaries, type predicates, and error `cause` parameters only.
- **No aliases for `unknown`**: Do not hide `unknown` behind a type alias, including a generic alias. Name the parsed domain type instead.
- **Typed dictionaries**: Give dictionary values a concrete type. Do not use `any`, `unknown`, `object`, or `{}` as the value contract inside the domain. Generic constraints such as `T extends Record<string, unknown>` are allowed.
- **Preserve known types**: Do not widen a known value to `unknown`, `any`, `object`, an anonymous object type, or an open dictionary and then assert it back. Preserve inference or use `satisfies`; finite-key `Record` types and empty dictionary accumulators are allowed.
- **Schema-derived types**: Reach for `Pick`/`Omit`/`Parameters`/`ReturnType`/`Awaited`/`typeof` before declaring a new interface.
- **Object args**: Pass typed objects instead of positional arguments so argument meaning is clear. This does not mean accepting the bare `object` type. Skip on hot paths such as per-frame rendering, tokenizers, and parsers.
- **Typed access and calls**: Use typed property access and function calls instead of `Reflect.get` and `Reflect.apply`. Parse dynamic input at the boundary.
- **Domain names**: Do not use `shape` in locally owned symbol names. Name the domain concept instead. External member names such as `schema.shape` are allowed.
- **Conditional fields**: Do not spread a conditional empty object to omit fields, such as `...(enabled ? { value } : {})`. Construct the intended variant explicitly. Do not replace omission with `undefined` unless the contract treats them as equivalent.
- **Single-pass array work**: Avoid adjacent eager `filter().map()` and `map().filter()` passes. Use a supported lazy iterator pipeline, `flatMap`, or a loop. Preserve callback order, indexes, sparse-array behavior, and `thisArg`. Check runtime support; TypeScript declarations do not supply a polyfill.
- **No accumulator copies**: Do not repeatedly copy a growing accumulator with spread, `Object.assign({}, acc, ...)`, `concat`, `slice`, `Array.from`, or other copy methods. Update a fresh, locally owned accumulator. Do not mutate shared input.
- **Readable spacing**: Separate top-level declarations, multiline bindings, control flow, returns, and completed blocks with blank lines. Keep compact local bindings, imports, and function overload groups together. Keep documentation attached to its declaration.
- **Real tests**: Do not mock what you can run. Prefer the framework's real test primitives with leak/disposable checks, and verify UI in a running build. Do not use Jest or Vitest module mocking (`mock`, `doMock`, or `unstable_mockModule`); use explicit dependency injection for dependencies that cannot run locally.
- **Structured telemetry**: Prefer structured logger diagnostics with enough context to debug from an id. Do not use `console.log` in shipped code.
