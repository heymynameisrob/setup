# Codebase Design

Use skill `codebase-design` for the architecture vocabulary (module, interface, depth, seam, adapter, leverage, locality) and its principles (the deletion test, "the interface is the test surface", "one adapter = hypothetical seam, two = real"). 

Use these terms exactly in every suggestion, and don't drift into "component," "service," "API," or "boundary."

Walk the diff/hunk and explore these questions:
- Where does understanding one concept require bouncing between many small modules?
- Where are modules shallow, with an interface nearly as complex as the implementation?
- Where have pure functions been extracted just for testability, but the real bugs hide in how they're called (no locality)?
- Where do tightly-coupled modules leak across their seams?
- Which parts of the codebase are untested, or hard to test through their current interface?

Identify parts where friction is caused and how we could re-architect if possible.
