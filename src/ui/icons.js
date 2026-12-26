// Iconos SVG de la interfaz y escape de texto para todo lo que se inserta con innerHTML
const svg = (d, width = 2) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

export const ICONS = {
  swap:    svg('M4 8h13l-3-3M20 16H7l3 3'),
  edit:    svg('M4 20h4L19 9l-4-4L4 16v4z'),
  trash:   svg('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'),
  plus:    svg('M12 5v14M5 12h14', 2.4),
  minus:   svg('M5 12h14', 2.4),
  bell:    svg('M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2zM10 20a2 2 0 0 0 4 0'),
  chevron: svg('M9 6l6 6-6 6', 2.2),
  check:   svg('M5 12l5 5L20 7', 2.6),
};

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Convierte cualquier valor en texto seguro para HTML (contenido y atributos)
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ESCAPES[ch]);
}
