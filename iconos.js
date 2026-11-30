// Íconos de respaldo cuando un producto no tiene foto
window.ICONS={
  plug:'<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  battery:'<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M22 11v2M7 10v4M11 10v4"/>',
  audio:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  fridge:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 9h14M8 5v2M8 12v4"/>',
  washer:'<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M7 5h2"/>',
  stove:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8" r="2"/><circle cx="15.5" cy="8" r="2"/><path d="M6 13h12v6H6z"/>',
  micro:'<rect x="2" y="5" width="20" height="14" rx="2"/><rect x="5" y="8" width="10" height="8" rx="1"/><path d="M18 9v1M18 13v1"/>',
  tv:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  watch:'<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V2h6v4M9 18v4h6v-4M12 10v2l1.5 1"/>',
  chip:'<path d="M6 2h9l4 4v16H6z"/><path d="M10 2v4M13 2v4"/>',
  fan:'<circle cx="12" cy="9" r="7"/><circle cx="12" cy="9" r="1.5"/><path d="M12 16v6M8 22h8"/>',
  blender:'<path d="M7 2h10l-2 12H9z"/><rect x="7" y="14" width="10" height="8" rx="2"/>',
  iron:'<path d="M3 18h18l-2-7a5 5 0 0 0-5-4H8"/><path d="M9 11h9"/>'
};
window.svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.ICONS[k]||window.ICONS.chip}</svg>`;
