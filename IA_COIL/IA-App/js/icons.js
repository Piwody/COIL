/* Iconos SVG propios (reemplazan a Font Awesome / Ionicons) */
const ICONS = {
  bars: '<path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  th: '<g fill="currentColor"><rect x="3" y="3" width="5" height="5" rx=".6"/><rect x="9.5" y="3" width="5" height="5" rx=".6"/><rect x="16" y="3" width="5" height="5" rx=".6"/><rect x="3" y="9.5" width="5" height="5" rx=".6"/><rect x="9.5" y="9.5" width="5" height="5" rx=".6"/><rect x="16" y="9.5" width="5" height="5" rx=".6"/><rect x="3" y="16" width="5" height="5" rx=".6"/><rect x="9.5" y="16" width="5" height="5" rx=".6"/><rect x="16" y="16" width="5" height="5" rx=".6"/></g>',
  archive: '<g fill="currentColor"><rect x="2" y="3" width="20" height="5" rx="1"/><path fill-rule="evenodd" d="M3.5 9.5h17V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19zM10 12a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2z"/></g>',
  tasks: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.5l1.6 1.6L7.5 4"/><path d="M3 12.5l1.6 1.6 2.9-3.1"/><path d="M10 6h11M10 13h11M10 19h11"/><circle cx="5.2" cy="19" r="1.6"/></g>',
  power: '<path d="M12 3v9M6.4 6.5a8 8 0 1 0 11.2 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  envelope: '<g fill="currentColor"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v.4l-9 6-9-6z"/><path d="M3 9.3V17.5A1.5 1.5 0 0 0 4.5 19h15a1.5 1.5 0 0 0 1.5-1.5V9.3l-9 6z"/></g>',
  lock: '<g fill="currentColor"><rect x="5" y="10.5" width="14" height="10" rx="1.8"/></g><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  user: '<g fill="currentColor"><circle cx="12" cy="7.5" r="4.2"/><path d="M4 20.5c0-4.2 3.6-6.6 8-6.6s8 2.4 8 6.6z"/></g>',
  plus: '<path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
  eye: '<path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" fill="currentColor"/><circle cx="12" cy="12" r="3.4" fill="#fff"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  pencil: '<path d="M3 17.3V21h3.7L19 8.7 15.3 5zM21.5 6.2a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19.7 8z" fill="currentColor"/>',
  trash: '<path d="M9 3h6l1 2h4v2H4V5h4zM5.5 8h13l-1 12.2a1.6 1.6 0 0 1-1.6 1.5H8.1a1.6 1.6 0 0 1-1.6-1.5z" fill="currentColor"/>',
  arrow: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.5 12h8M12.5 8l4 4-4 4" fill="none" style="stroke:var(--arrow-cut,rgba(0,0,0,.55))" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  chart: '<g fill="currentColor"><rect x="2" y="13" width="5" height="9"/><rect x="9.5" y="2" width="5" height="20"/><rect x="17" y="8" width="5" height="14"/></g>',
  bag: '<path d="M6 8h12l1.2 13H4.8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M8.5 11V7a3.5 3.5 0 0 1 7 0v4" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="8.7" cy="12.5" r="1.5" fill="currentColor"/><circle cx="15.3" cy="12.5" r="1.5" fill="currentColor"/>',
  userplus: '<g fill="currentColor"><circle cx="9" cy="7" r="4.2"/><path d="M1 21c0-4.4 3.4-7 8-7s8 2.6 8 7z"/><path d="M19 6v3h-3v2h3v3h2v-3h3V9h-3V6z"/></g>',
  pie: '<g fill="currentColor"><path d="M11 3.1V13h9.9A9.9 9.9 0 0 0 11 3.1z"/><path d="M9 5.2A9.5 9.5 0 1 0 18.8 15H9z"/></g>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'
};

function icon(name, size) {
  size = size || 16;
  return '<svg class="icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}
