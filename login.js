// ==========================================================================
// LOGIN DE LA DEMO — Capi, el capibara recepcionista
// ==========================================================================
const DEMO_USER = 'admin';
const DEMO_PASS = '1234';

// ==========================================================================
// 1. REFERENCIAS A ELEMENTOS DEL DOM
// ==========================================================================
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const loginForm = document.querySelector('#loginForm');
const themeToggleBtn = document.querySelector('#themeToggle');
const togglePasswordBtn = document.querySelector('#toggle-password');
const capi = document.querySelector('.capi');

// ==========================================================================
// 2. ESTADOS DE CAPI
// Cada estado es una clase en el SVG (is-looking, is-covering, is-happy,
// is-error, is-sleeping); el CSS de login.css hace el resto.
// ==========================================================================
const setState = (name, on) => capi.classList.toggle(`is-${name}`, on);

// Reinicia un estado aunque ya estuviera activo, para repetir su animación.
function replayState(name, ms) {
  setState(name, false);
  void capi.getBoundingClientRect();
  setState(name, true);
  clearTimeout(replayState[name]);
  if (ms) replayState[name] = setTimeout(() => setState(name, false), ms);
}

function setLook(lx, ly, tilt) {
  capi.style.setProperty('--lx', lx.toFixed(2));
  capi.style.setProperty('--ly', ly.toFixed(2));
  capi.style.setProperty('--tilt', tilt.toFixed(2));
}

// Mira el cursor del campo de usuario: mide el texto hasta el cursor con un canvas.
const measure = document.createElement('canvas').getContext('2d');
function lookAtCaret() {
  const style = getComputedStyle(email);
  measure.font = style.font;
  const textWidth = measure.measureText(email.value.slice(0, email.selectionEnd ?? email.value.length)).width;
  const field = email.getBoundingClientRect();
  const caretX = field.left + parseFloat(style.paddingLeft) + textWidth - email.scrollLeft;
  const box = capi.getBoundingClientRect();
  const dx = Math.max(-1, Math.min(1, (caretX - (box.left + box.width / 2)) / (field.width / 2)));
  setLook(dx * 7, 4, dx * 4);
}

const resetLook = () => setLook(0, 0, 0);
const coverEyes = () => setState('covering', true);
const uncoverEyes = () => setState('covering', false);

// Se duerme tras un rato sin uso; cualquier movimiento lo despierta.
const SLEEP_AFTER = 15000;
let sleepTimer;
function wake() {
  setState('sleeping', false);
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => {
    if (document.activeElement !== email && document.activeElement !== password) setState('sleeping', true);
  }, SLEEP_AFTER);
}
['pointermove', 'pointerdown', 'keydown', 'focusin'].forEach(ev => document.addEventListener(ev, wake, { passive: true }));

// ==========================================================================
// 3. EVENTOS DE LOS CAMPOS
// ==========================================================================
email.addEventListener('focus', e => {
  e.target.parentElement.classList.add('focusWithText');
  setState('looking', true);
  lookAtCaret();
});
email.addEventListener('input', lookAtCaret);
email.addEventListener('keyup', lookAtCaret);
email.addEventListener('click', lookAtCaret);
email.addEventListener('blur', e => {
  if (e.target.value === '') e.target.parentElement.classList.remove('focusWithText');
  setState('looking', false);
  resetLook();
});

password.addEventListener('focus', () => {
  // Con la contraseña visible, Capi puede mirar.
  if (password.type === 'password') coverEyes();
});
password.addEventListener('blur', event => {
  // El botón del ojo es parte del mismo control: si el foco pasa a él, seguir tapado.
  if (event.relatedTarget === togglePasswordBtn) return;
  uncoverEyes();
});

// ==========================================================================
// 4. MOSTRAR / OCULTAR CONTRASEÑA
// ==========================================================================
// Mantener el foco en el campo al pulsar el botón con mouse o pantalla táctil.
togglePasswordBtn?.addEventListener('pointerdown', event => event.preventDefault());
togglePasswordBtn?.addEventListener('blur', event => {
  if (event.relatedTarget !== password) uncoverEyes();
});
togglePasswordBtn?.addEventListener('click', () => {
  const isHidden = password.type === 'password';
  password.type = isHidden ? 'text' : 'password';
  // Contraseña visible: Capi destapa los ojos; oculta: vuelve a taparlos.
  if (isHidden) uncoverEyes(); else coverEyes();

  togglePasswordBtn.querySelector('.eye-show').style.display = isHidden ? 'none' : 'block';
  togglePasswordBtn.querySelector('.eye-hide').style.display = isHidden ? 'block' : 'none';
  togglePasswordBtn.setAttribute('aria-label', isHidden ? 'Ocultar contraseña' : 'Mostrar contraseña');
  togglePasswordBtn.setAttribute('aria-pressed', String(isHidden));
});

// ==========================================================================
// 5. BIENVENIDA: Capi saluda al abrir la página
// ==========================================================================
replayState('happy', 1400);
wake();

// ==========================================================================
// 6. CONMUTADOR DE TEMAS (LIGHT/DARK MODE)
// ==========================================================================

// Cargar tema guardado
function readTheme() { try { return localStorage.getItem('theme'); } catch (err) { return null; } }
const savedTheme = readTheme();
if (savedTheme === 'light') {
  document.body.classList.add('light-mode');
}

themeToggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('light-mode');
  const newTheme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
  try { localStorage.setItem('theme', newTheme); } catch (err) { }
});

// ==========================================================================
// 7. ACCESO DE LA DEMO
// Usuario y clave fijos, visibles en este archivo: sirve para mostrar el
// login, NO para proteger información real.
// ==========================================================================

/**
 * Muestra mensaje de error en el formulario
 */
function showLoginError(message) {
    // Remover errores anteriores
    const existingError = document.querySelector('.form-error-message');
    if (existingError) existingError.remove();
    
    // Marcar campos como error
    email.classList.add('error');
    password.classList.add('error');
    
    // Crear mensaje
    const errorMsg = document.createElement('div');
    errorMsg.className = 'form-error-message';
    errorMsg.textContent = message;
    errorMsg.style.cssText = `
        color: var(--error-color, #ef4444);
        text-align: center;
        margin-top: 12px;
        font-size: 0.85rem;
        font-weight: 500;
        animation: fadeIn 0.3s ease;
        background: rgba(239, 68, 68, 0.1);
        padding: 10px;
        border-radius: 8px;
    `;
    
    const submitBtn = document.querySelector('#login');
    submitBtn.parentElement.appendChild(errorMsg);
    
    // Capi se confunde
    replayState('error', 2200);
    
    // Limpiar después de 3 segundos
    clearTimeout(showLoginError.timer);
    showLoginError.timer = setTimeout(() => {
        email.classList.remove('error');
        password.classList.remove('error');
        if (errorMsg.parentElement) {
            errorMsg.remove();
        }
    }, 3000);
}

/**
 * Muestra animación de éxito y redirige
 */
function showLoginSuccess(userName) {
    // Limpiar errores
    email.classList.remove('error');
    password.classList.remove('error');
    const existingError = document.querySelector('.form-error-message');
    if (existingError) existingError.remove();
    
    // Mostrar mensaje de éxito
    const successMsg = document.createElement('div');
    successMsg.className = 'form-success-message';
    successMsg.textContent = `¡Bienvenido ${userName}!`;
    successMsg.style.cssText = `
        color: var(--accent);
        text-align: center;
        margin-top: 12px;
        font-size: 0.9rem;
        font-weight: 600;
        animation: fadeIn 0.3s ease;
    `;
    
    const submitBtn = document.querySelector('#login');
    submitBtn.parentElement.appendChild(successMsg);
    
    // Deshabilitar botón
    submitBtn.disabled = true;
    submitBtn.textContent = 'Iniciando sesión...';
    
    // Capi celebra
    setState('error', false);
    setState('happy', true);
    
    // Redirigir al dashboard
    setTimeout(() => {
        window.location.href = 'panel.html';
    }, 1100);
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const user = email.value.trim().toLowerCase();
  const pass = password.value;

  if (!user || !pass) {
    showLoginError('Por favor completa todos los campos');
    return;
  }

  if (user !== DEMO_USER || pass !== DEMO_PASS) {
    showLoginError('Usuario o contraseña incorrectos');
    uncoverEyes();
    password.value = '';
    password.focus();
    return;
  }

  try { sessionStorage.setItem('roomdesk_demo_session', '1'); } catch (err) { }
  uncoverEyes();
  showLoginSuccess('admin');
});

// ==========================================================================
// 8. MANEJO DE TECLAS (ACCESIBILIDAD)
// ==========================================================================

// Permitir submit con Enter desde cualquier campo
password.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    loginForm.requestSubmit();
  }
});
