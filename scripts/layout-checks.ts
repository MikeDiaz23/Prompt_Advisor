export function findLayoutIssues() {
  const issues: Array<{
    target: string;
    axis: string;
    box: number;
    content: number;
    text: string;
  }> = [];
  if (document.documentElement.scrollWidth > innerWidth + 2)
    issues.push({
      target: 'html',
      axis: 'horizontal',
      box: innerWidth,
      content: document.documentElement.scrollWidth,
      text: '',
    });
  for (const node of document.querySelectorAll<HTMLElement>('body *')) {
    if (
      node.closest('.sr-only, [hidden], [aria-hidden="true"]') ||
      ['TEXTAREA', 'INPUT', 'SVG', 'SCRIPT', 'STYLE'].includes(node.tagName)
    )
      continue;
    const style = getComputedStyle(node);
    if (
      !node.getClientRects().length ||
      style.visibility === 'hidden' ||
      !node.clientWidth ||
      !node.clientHeight
    )
      continue;
    if (!node.innerText?.trim()) continue;
    if (node.scrollWidth > node.clientWidth + 2)
      issues.push({
        target: node.id
          ? '#' + node.id
          : node.tagName.toLowerCase() + '.' + String(node.className).trim().replaceAll(' ', '.'),
        axis: 'horizontal',
        box: node.clientWidth,
        content: node.scrollWidth,
        text: (node.textContent || '').trim().slice(0, 80),
      });
    const bounded =
      ['hidden', 'clip'].includes(style.overflowY) ||
      parseFloat(style.borderTopWidth) > 0 ||
      (style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent') ||
      ['BUTTON', 'SELECT'].includes(node.tagName);
    // Display-font ink can extend slightly beyond an unboxed line-height.
    // Report vertical overflow where a real box or clipping boundary exists.
    if (
      bounded &&
      node.scrollHeight > node.clientHeight + 2 &&
      !['auto', 'scroll'].includes(style.overflowY)
    )
      issues.push({
        target: node.id
          ? '#' + node.id
          : node.tagName.toLowerCase() + '.' + String(node.className).trim().replaceAll(' ', '.'),
        axis: 'vertical',
        box: node.clientHeight,
        content: node.scrollHeight,
        text: (node.textContent || '').trim().slice(0, 80),
      });
  }
  return issues;
}
