const paths = {
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 10h.01M16 10h.01M7.5 14h9c-1.6 5-7.4 5-9 0Z"/>',
  case: '<rect x="2" y="6" width="20" height="15" rx="3"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M2 11q10 5 20 0m-10 1v2"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  branch: '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="7" r="2.5"/><path d="M6 7.5v9m12-7C18 16 6 12 6 16"/>',
  paddle: '<path d="M8 15c-2.4-2.8-1.2-7.1 1.9-10s7.2-3.1 9.4-.8 1.7 6.5-1.4 9.4c-2.1 2-4.6 3-7 2.5l-4.7 4.7a1.5 1.5 0 0 1-2.1-2.1L8 15Zm.6-8.4 8.5 8.1"/><circle cx="19.5" cy="19.5" r="2.2"/>',
  arrow: '<path d="M4 12h15m-7-7 7 7-7 7"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  more: '<circle cx="12" cy="12" r="10"/><path d="M7 12h.1m4.8 0h.1m4.8 0h.1"/>',
  doc: '<path d="M6 2h9l4 4v16H6zM14 2v5h5M9 12h7m-7 4h5"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  chip: '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2v3m6-3v3m4 4h3m-3 6h3M9 19v3m6-3v3M2 9h3m-3 6h3"/>',
  home: '<path d="m3 11 9-8 9 8M5 10v11h14V10"/>',
};

export const icon = (name, size = 18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
