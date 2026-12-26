// Punto de entrada de la app: registra todos los event listeners del DOM e inicia las suscripciones a Firestore
import './styles/main.css';
import { subscribeMain, subscribeStructure }   from './services/mainService.js';
import { subscribeLists }                      from './services/listsService.js';
import { renderMain, togglePending, clearAll } from './ui/mainList.js';
import { renderLists }                         from './ui/customLists.js';
import { addDetailItem }                       from './ui/detail.js';
import { openModal, closeModal, createList, openEditModal, clearReminder } from './ui/modal.js';
import { switchTab, goBackToLists }            from './ui/navigation.js';
import { state, resetState }                   from './state/appState.js';
import { watchAuth, signInWithGoogle, signOutAndClear, signOutOnly, onAccessDenied } from './services/authService.js';

// ── Navegación por tabs ─────────────────────────────────────────────────────
document.getElementById('tab-main').addEventListener('click', () => switchTab('main'));
document.getElementById('tab-lists').addEventListener('click', () => switchTab('lists'));

// ── Pantalla principal ──────────────────────────────────────────────────────
document.getElementById('btn-pending').addEventListener('click', togglePending);
document.getElementById('btn-clear').addEventListener('click', clearAll);
document.getElementById('main-search').addEventListener('input', renderMain);

// ── Pantalla detalle ────────────────────────────────────────────────────────
document.getElementById('btn-back').addEventListener('click', goBackToLists);
document.getElementById('btn-add-item').addEventListener('click', addDetailItem);
document.getElementById('new-item-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addDetailItem();
});

// ── Modal nueva/editar lista ────────────────────────────────────────────────
document.getElementById('btn-new-list').addEventListener('click', openModal);
document.getElementById('btn-modal-cancel').addEventListener('click', closeModal);
document.getElementById('btn-modal-create').addEventListener('click', createList);
document.getElementById('btn-clear-reminder').addEventListener('click', clearReminder);
document.getElementById('modal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });
document.getElementById('modal-name').addEventListener('keydown', e => { if (e.key === 'Enter') createList(); });

// Botón editar lista desde la pantalla de detalle
document.getElementById('btn-detail-edit').addEventListener('click', () => {
  if (state.currentListId) openEditModal(state.currentListId);
});

// Delegación de eventos para editar y recordatorio en el contenedor de listas
document.getElementById('lists-container').addEventListener('click', e => {
  const editBtn     = e.target.closest('[data-action="edit-list"]');
  const reminderBtn = e.target.closest('[data-action="reminder-list"]');
  if (editBtn)     { e.stopPropagation(); openEditModal(editBtn.dataset.id); }
  if (reminderBtn) { e.stopPropagation(); openEditModal(reminderBtn.dataset.id); }
});

// ── Sesión: sin cuenta permitida no se abre ninguna suscripción a Firestore ─
const authError = document.getElementById('auth-error');
const googleBtn = document.getElementById('btn-google');

function showAuthError(message) {
  authError.textContent = message;
  authError.hidden = !message;
}

googleBtn.addEventListener('click', async () => {
  showAuthError('');
  googleBtn.disabled = true;
  try {
    await signInWithGoogle();
  } catch (err) {
    if (err?.code !== 'auth/popup-closed-by-user' && err?.code !== 'auth/cancelled-popup-request') {
      console.error('[auth] Error al iniciar sesión:', err);
      showAuthError(err?.code === 'auth/popup-blocked'
        ? 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo de nuevo.'
        : 'No se pudo iniciar sesión. Inténtalo de nuevo.');
    }
  } finally {
    googleBtn.disabled = false;
  }
});

document.getElementById('btn-signout').addEventListener('click', signOutAndClear);

let started = false;

watchAuth(user => {
  document.body.classList.remove('checking');
  if (!user) {
    resetState();
    started = false;
    document.body.classList.add('locked');
    return;
  }
  document.getElementById('session-email').textContent = user.email;
  document.body.classList.remove('locked');
  if (started) return;
  started = true;
  subscribeMain(renderMain);
  subscribeStructure(renderMain);
  subscribeLists(renderLists);
});

// Cuenta de Google válida pero no autorizada en las reglas: se avisa y se cierra la sesión
onAccessDenied(async () => {
  if (!started) return;
  started = false;
  resetState();
  document.body.classList.add('locked');
  showAuthError('Esta cuenta no tiene acceso a la lista. Entra con una de las cuentas autorizadas.');
  await signOutOnly();
});
