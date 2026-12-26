// Renderiza la pantalla "Mis Listas": tarjetas de listas personalizadas con progreso, edición y eliminación
import { state }                          from '../state/appState.js';
import { detailStats, buildGCalUrl, formatReminder } from '../utils/statsUtils.js';
import { deleteListFromDB }              from '../services/listsService.js';
import { openList }                      from './detail.js';
import { ICONS, escapeHtml }             from './icons.js';

// Devuelve true si el recordatorio ya ha pasado
function isExpired(isoString) {
  return new Date(isoString) < new Date();
}

// Renderiza las tarjetas de todas las listas personalizadas con su progreso y acciones
export function renderLists() {
  const container = document.getElementById('lists-container');
  container.innerHTML = '';

  if (!state.customLists.length) {
    container.innerHTML = `<div class="empty">Aún no tienes listas personalizadas.<br>¡Crea la primera!</div>`;
    return;
  }

  state.customLists.forEach(list => {
    const { total, done } = detailStats(list);
    const pct = total > 0 ? ((done / total) * 100).toFixed(0) : 0;

    const hasReminder = !!list.reminder;
    const expired     = hasReminder && isExpired(list.reminder);

    const card = document.createElement('div');
    card.className = 'list-card';
    card.innerHTML = `
      <div class="list-card-emoji">${escapeHtml(list.emoji)}</div>
      <div class="list-card-info">
        <div class="list-card-name">${escapeHtml(list.name)}</div>
        <div class="list-card-meta">${done}/${total} seleccionados</div>
        ${hasReminder ? `
          <div class="reminder-badge${expired ? ' expired' : ''}">
            ${escapeHtml(formatReminder(list.reminder))}
            ${list.reminderSynced
              ? `<span class="reminder-synced">En Calendar</span>`
              : `<a class="reminder-gcal-link" href="${escapeHtml(buildGCalUrl(list))}" target="_blank" rel="noopener">+ Google Calendar</a>`
            }
          </div>` : ''}
        <div class="list-card-prog">
          <div class="list-card-prog-fill" style="width:${pct}%"></div>
        </div>
      </div>
      <span class="list-card-arrow">${ICONS.chevron}</span>
      <button class="icon-btn sm reminder-btn${hasReminder ? ' has-reminder' : ''}" data-action="reminder-list" data-id="${escapeHtml(list.id)}" title="${hasReminder ? 'Cambiar recordatorio' : 'Añadir recordatorio'}" aria-label="${hasReminder ? 'Cambiar recordatorio' : 'Añadir recordatorio'}">${ICONS.bell}</button>
      <button class="icon-btn sm list-card-edit" data-action="edit-list" data-id="${escapeHtml(list.id)}" title="Editar lista" aria-label="Editar lista">${ICONS.edit}</button>
      <button class="icon-btn sm danger list-card-delete" title="Eliminar" aria-label="Eliminar lista">${ICONS.trash}</button>
    `;

    card.querySelector('.list-card-info').addEventListener('click', () => openList(list.id));
    card.querySelector('.list-card-arrow').addEventListener('click', () => openList(list.id));
    card.querySelector('.list-card-delete').addEventListener('click', e => {
      e.stopPropagation();
      deleteList(list.id);
    });
    // Evitar que el link de Google Calendar dentro de list-card-info abra también la lista
    const gcalLink = card.querySelector('.reminder-gcal-link');
    if (gcalLink) gcalLink.addEventListener('click', e => e.stopPropagation());

    container.appendChild(card);
  });
}

// Pide confirmación al usuario y elimina la lista de Firestore
function deleteList(id) {
  if (!confirm('¿Eliminar esta lista?')) return;
  deleteListFromDB(id);
  // El listener de Firestore actualiza customLists y llama a renderLists automáticamente
}
