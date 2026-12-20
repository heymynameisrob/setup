# Glossary

Use these terms exactly: don't substitute "component," "service," "API," or "boundary." Consistent language is the whole point.

## Coding

**Module**: anything with an interface and an implementation. Deliberately scale-agnostic: a function, class, Component, or package. Avoid: unit, service, and "component" as a general word for any module (see Component).

**Component**: a UI component. A type of Module whose seams are props, slots or children, events, and context. A Component is either Presentational (no app logic, gets everything through its seams) or a Container (holds app logic and connects it to Presentational Components). Avoid: widget, block, element (means a DOM element).

**Container**: a Component that holds app logic (state, routing, data fetching, translation) and connects it to Presentational Components through their seams. It is their Consumer. Avoid: provider, wrapper, smart component.

**Presentational**: a Component with no app logic. It gets all data and behaviour from its Consumer through its seams. UI components are Presentational. Avoid: dumb component, pure component.

**Interface**: everything a Consumer must know to use the module correctly: the type signature, but also invariants, ordering constraints, error modes, required configuration, and performance characteristics. Avoid: API, signature, contract.

**Implementation**: what's inside a module, its body of code. Distinct from Adapter: a thing can be a small adapter with a large implementation (a Postgres repo) or a large adapter with a small implementation (an in-memory fake).

**Depth**: leverage at the interface. The amount of behaviour a Consumer (or test) can exercise per unit of interface they have to learn. A module is deep when a large amount of behaviour sits behind a small interface, shallow when the interface is nearly as complex as the implementation.

**Boundary**: a line that separates two Modules by ownership or domain. It tells you who owns what. It does not tell you if you can change what is on the other side. Do not use "boundary" to mean "seam". Avoid: layer, edge (they suggest a stack or a graph, which is a different shape).

**Seam**: a place where a Consumer can change what a Module does, from outside, without changing the Module's own code. In a Vue Component, props, slots, emits, and provide/inject are seams: the parent puts data or components in, and the component file stays the same. 

**Consumer**: the code that uses a Module and gives it what it needs through the Interface. For a Vue Component, the Consumer is the parent template that renders it and passes props. A test is also a Consumer.
Avoid: caller, instance, user (they have other meanings in n8n).

**Adapter**: a concrete thing that satisfies an interface at a boundary. Describes role (what slot it fills), not substance (what's inside).

**Leverage**: what Consumers get from depth. More capability per unit of interface they learn. One implementation pays back across N Consumers and M tests.

**Locality**: what maintainers get from depth. Change, bugs, knowledge, and verification concentrate in one place rather than spreading across Consumers. Fix once, fixed everywhere.
