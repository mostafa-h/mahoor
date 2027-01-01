/*
  CHANGE THE SLICES HERE. Save, then refresh preview/slices.html.

  The sizes are in units, not pixels: the whole picture is about 1360 wide and 700 high
  and shrinks or grows with the screen. Phones use the same settings, four slices to a row.
*/
globalThis.NEXUS_SLICES = {
  width: 124,        // width of every slice
  gap: 7,            // space between two slices
  start: 362,        // where the first slice begins; make it bigger if the names on the left touch a slice
  paleShapes: true,  // the two pale shapes behind the slices: true or false

  /*
    One line is one slice, from left to right.
    Fewer slices: delete a line. More slices: copy a line. New order: move a line.

    page     which screenshot, "01" to "08" (a page can be used more than once)
    title    the name in the list on the left
    colour   the colour over the screenshot, written like "#ffc801"
    look     what to show of the page: "number" or "drawing"
    y        how far down the slice starts; 0 is the top
    height   how long it is
    top      how it is cut at the top
    bottom   how it is cut at the bottom

    The cuts:
      "flat"            straight across
      "point"           steep cut against the lean, wide tip
      "point-reverse"   same angle, sloping the other way: a very long, thin tip (best on a slice 400 or longer, and at one end only)
      "spear"           gentle cut along the lean, sharp tip
      "spear-reverse"   same angle, sloping the other way: a low, wide tip

    You can also add these to a line:
    width: 200    this slice only; the ones after it move along
    x: 30         push this slice only to the right; x: -30 pushes it to the left
  */
  slices: [
    { page: "01", title: "Personal identity",    colour: "#172b36", look: "drawing", y: 318, height: 290, top: "flat",  bottom: "flat" },
    { page: "02", title: "Contact & address",    colour: "#ffc801", look: "number",  y: 130, height: 400, top: "point", bottom: "point" },
    { page: "03", title: "Professional details", colour: "#8fa6a6", look: "drawing", y: 262, height: 380, top: "flat",  bottom: "flat" },
    { page: "04", title: "Financial profile",    colour: "#114c5a", look: "number",  y: 20,  height: 410, top: "flat",  bottom: "point" },
    { page: "05", title: "Agreements",           colour: "#ff9932", look: "drawing", y: 205, height: 450, top: "point", bottom: "flat" },
    { page: "06", title: "Online trading exam",  colour: "#b9d0c8", look: "number",  y: 70,  height: 330, top: "flat",  bottom: "flat" },
    { page: "07", title: "Documents",            colour: "#2e6f7e", look: "drawing", y: 290, height: 400, top: "point", bottom: "point" },
    { page: "08", title: "Final review",         colour: "#ffdb5c", look: "number",  y: 105, height: 350, top: "spear", bottom: "flat" },
  ],
};
