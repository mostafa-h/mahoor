/* Boxes that stand on top of each other take turns: one is cut top left and bottom right, the next top right and bottom left.
   Which box is under which depends on the width of the window, so this looks at where they really are. */
const BOXES = ".group:not(.plain),.rec,.msg,.sum,.docs details,.upload,.jumps button,.skel:not(.ghost)>div,.banner";
const NEAR = 30;

function mark() {
  const all = [...document.querySelectorAll<HTMLElement>(BOXES)].map((el) => ({ el, r: el.getBoundingClientRect(), flip: false })).filter((b) => b.r.width > 0);
  const over = (a: DOMRect, b: DOMRect) => a.left < b.right - 8 && b.left < a.right - 8 && b.top - a.bottom > -2 && b.top - a.bottom < NEAR;
  // The list of problems comes and goes. It adapts to the box below it, so that the others keep their shape.
  const guest = (el: Element) => !!el.closest(".slip.first");
  for (const b of all) {
    if (guest(b.el)) continue;
    const above = all.findLast((a) => a !== b && !guest(a.el) && over(a.r, b.r));
    b.flip = !!above && !above.flip;
  }
  for (const g of all) if (guest(g.el)) g.flip = !all.find((b) => b !== g && over(g.r, b.r))?.flip;
  for (const b of all) if (b.el.dataset.flip !== String(b.flip)) b.el.dataset.flip = String(b.flip);
}

/** Runs before the browser paints, so no box is seen changing. */
export function watchStacks() {
  mark();
  const nodes = new MutationObserver(mark), size = new ResizeObserver(mark);
  nodes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
  size.observe(document.body);
  return () => { nodes.disconnect(); size.disconnect(); };
}
