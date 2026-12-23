function validarEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function mostrarError(mensaje) {
  const errorPrevio = document.querySelector('.error-message');
  if (errorPrevio) {
    errorPrevio.remove();
  }

  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.style.cssText = `
    color: #ffffff;
    background: #e22134;
    border: 1px solid #e22134;
    padding: 10px;
    border-radius: 6px;
    margin: 0 0 12px;
    text-align: center;
    font-size: 0.85rem;
    position: relative;
    z-index: 1000;
  `;
  errorDiv.textContent = mensaje;

  const loginFormInner = document.querySelector('.login-form-inner');
  if (loginFormInner) {
    loginFormInner.insertBefore(errorDiv, loginFormInner.firstChild);
  }

  setTimeout(() => {
    if (errorDiv.parentNode) {
      errorDiv.remove();
    }
  }, 5000);
}

function mostrarCargando(elemento, texto = 'Cargando...') {
  if (!elemento) return;
  elemento.disabled = true;
  elemento.dataset.textoOriginal = elemento.textContent;
  elemento.textContent = texto;
}

function ocultarCargando(elemento) {
  if (!elemento) return;
  elemento.disabled = false;
  elemento.textContent = elemento.dataset.textoOriginal || 'Iniciar Sesión';
}

function login() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const btnLogin = document.getElementById('btnLogin');

  if (!email || !validarEmail(email)) {
    mostrarError('Por favor ingresa un correo válido');
    return;
  }

  if (!password) {
    mostrarError('Por favor ingresa tu contraseña');
    return;
  }

  mostrarCargando(btnLogin, 'Iniciando sesión...');

  const resultado = window.WeeksoundStore.iniciarSesion(email, password);

  if (resultado.ok && resultado.usuario) {
    if (btnLogin) {
      btnLogin.textContent = `¡Bienvenido, ${resultado.usuario.nombre}!`;
      btnLogin.style.backgroundColor = '#22c55e';
    }

    setTimeout(() => {
      window.location.href = './encuesta.html';
    }, 550);
  } else {
    ocultarCargando(btnLogin);
    mostrarError(resultado.error || 'Credenciales inválidas');
  }
}

function entrarComoInvitado() {
  window.WeeksoundStore.iniciarComoInvitado();
  window.location.href = './encuesta.html';
}

function continuarSesion() {
  const usuario = window.WeeksoundStore.obtenerUsuario(false);
  if (!usuario) {
    entrarComoInvitado();
    return;
  }

  if (window.WeeksoundStore.tieneEncuestaGuardada()) {
    window.location.href = './reproductor.html';
  } else {
    window.location.href = './encuesta.html';
  }
}

function rellenarDemo() {
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  if (emailInput) emailInput.value = 'demo@weeksound.com';
  if (passwordInput) passwordInput.value = 'demo123';
}

function desplegar(forzarEstado) {
  const form = document.querySelector('.login-form');
  if (!form) return;
  if (typeof forzarEstado === 'boolean') {
    form.classList.toggle('active', forzarEstado);
  } else {
    form.classList.toggle('active');
  }

  if (form.classList.contains('active')) {
    const emailInput = document.getElementById('email');
    if (emailInput) emailInput.focus();
  }
}

function inicializarInicio() {
  const usuarioActual = window.WeeksoundStore.obtenerUsuario(false);
  const btnContinuar = document.getElementById('btnContinuarSesion');
  if (usuarioActual && btnContinuar) {
    btnContinuar.style.display = 'inline-block';
    btnContinuar.textContent = `Continuar como ${usuarioActual.nombre}`;
  }

  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const manejarEnter = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      login();
    }
  };

  if (emailInput) emailInput.addEventListener('keydown', manejarEnter);
  if (passwordInput) passwordInput.addEventListener('keydown', manejarEnter);

  document.addEventListener('click', (event) => {
    const dropdown = document.querySelector('.dropdown');
    const loginForm = document.querySelector('.login-form');
    if (
      dropdown &&
      loginForm &&
      loginForm.classList.contains('active') &&
      !dropdown.contains(event.target)
    ) {
      loginForm.classList.remove('active');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarInicio);
} else {
  inicializarInicio();
}
