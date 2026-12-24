/**
 * Wraps every table in a horizontally scrollable container. Without it, a table
 * wider than the screen stretches the whole page on mobile. The container is
 * focusable so it can also be scrolled with the keyboard.
 */
export function satteriTableScroll() {
  return {
    name: 'table-scroll',
    element: {
      filter: ['table'],
      visit(node, ctx) {
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-scroll'], tabIndex: 0 },
          children: [],
        })
      },
    },
  }
}
