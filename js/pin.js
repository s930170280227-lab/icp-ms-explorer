'use strict';

// Both the shared diagrams and the cone viewer have their own per-view selections.
function bindPinDismissal(hasPin, clear) {
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && hasPin() && !document.querySelector('dialog[open]')) clear();
  });
  document.addEventListener('click', event => {
    if (!hasPin() || event.defaultPrevented || document.querySelector('dialog[open]')) return;
    if (event.target.closest('dialog, a, button, input, select, textarea, label, summary, [role="button"], .part-target, .pair, [contenteditable]')) return;
    if (window.getSelection()?.isCollapsed === false) return;
    clear();
  });
}
