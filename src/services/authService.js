// Inicio de sesión con Google. Quién puede leer y escribir lo deciden las reglas de Firestore (firestore.rules)
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { terminate, clearIndexedDbPersistence } from 'firebase/firestore';
import { auth, db } from '../config/firebase.js';

// Lo emite syncIndicator.setError cuando Firestore responde permission-denied
const DENIED_EVENT = 'listup:acceso-denegado';

// Escucha los cambios de sesión: onChange(user | null)
export function watchAuth(onChange) {
  return onAuthStateChanged(auth, onChange);
}

// Abre la ventana de Google para iniciar sesión
export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, provider);
}

// Cierra sesión y borra la caché local de Firestore para no dejar datos en el dispositivo
export async function signOutAndClear() {
  await signOut(auth);
  try {
    await terminate(db);
    await clearIndexedDbPersistence(db);
  } catch (err) {
    console.error('[authService] No se pudo limpiar la caché local:', err);
  }
  location.reload();
}

// Cierra sesión sin recargar (se usa cuando la cuenta no está autorizada, para mostrar el aviso)
export function signOutOnly() {
  return signOut(auth);
}

export function onAccessDenied(handler) {
  window.addEventListener(DENIED_EVENT, handler);
}
