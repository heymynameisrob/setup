---
name: React Freeze
tags:
  - react
  - suspense
  - dom-freeze
  - frozen-content
  - exit-animation
  - leave-transition
  - content-shift
  - layout-shift
  - flicker
  - popover
  - dropdown-menu
  - fragment-ref
  - use-insertion-effect
---

# React Freeze

A trick to stop content shift on exit animations, particularly on popover menus.

## How it works

Content can shift when an exit animation triggers. For example, if you have a list of items you want to check/uncheck and when that happens it closes the menu. As the menu exits, you see a flash of content change you just triggered. This looks ugly.

What we want is to 'freeze' the DOM change until the animation is done.

When React uses Suspense, it continues to render suspended subtrees but doesn’t commit their changes to the DOM, so they remain “frozen” in their pre-suspended state. The only problem is that React also hides them with display: none !important while they’re suspended.

This is a small wrapper around Suspense that un-applied this style. Use Fragment ref to target the child DOM nodes of the Suspense. Here’s the full code:

## Pattern

Here's how to use it in a Popover

```tsx
<Dialog.Root>
  <Dialog.Trigger />
  <Freeze frozen={isExiting}>
    <Dialog.Content />
  </Freeze>
</Dialog.Root>
```

```tsx
import * as React from "react";

export function Freeze({
  frozen,
  children,
}: {
  frozen: boolean;
  children: React.ReactNode;
}) {
  const elementsRef = React.useRef(new Set<HTMLElement>());
  const fragmentRef: React.RefCallback<React.FragmentInstance> = (frag) => {
    if (!frag) return;
    // Use a custom observer to store the child DOM nodes in a ref,
    // because FragmentInstance doesn't offer an API to do it directly.
    const observer = new ElementsObserver(elementsRef);

    frag.observeUsing(observer);
    return () => {
      frag?.unobserveUsing(observer);
    };
  };

  // An insertion effect is the earliest opportunity to undo Suspense's `display: none`
  React.useInsertionEffect(() => {
    if (!frozen) return;
    elementsRef.current.forEach((element) => {
      element.style.display = "";
    });
  }, [frozen]);

  return (
    <React.Fragment ref={fragmentRef}>
      <React.Suspense>
        {frozen && <Suspend />}
        {children}
      </React.Suspense>
    </React.Fragment>
  );
}

// A custom observer to store DOM nodes in a ref:
class ElementsObserver {
  constructor(
    private readonly elementsRef: React.RefObject<Set<HTMLElement>>,
  ) {}

  observe(element: HTMLElement) {
    this.elementsRef.current.add(element);
  }
  unobserve(element: HTMLElement) {
    this.elementsRef.current.delete(element);
  }
  disconnect() {
    this.elementsRef.current.clear();
  }
}

const infinitePromise = new Promise<never>(() => {});
function Suspend() {
  React.use(infinitePromise);
  return null;
}
```

### Reference

From this blog post: https://barvian.me/react-exit-animations
