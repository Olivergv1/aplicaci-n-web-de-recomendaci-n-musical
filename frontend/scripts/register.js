function validarEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validarPassword(password) {
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
  return passwordRegex.test(password);
}

function mostrarAlerta(mensaje, tipo) {
  const mensajePrevio = document.querySelector(
    '.error-message, .success-message'
  );
  if (mensajePrevio) {
    mensajePrevio.remove();
  }

  const div = document.createElement('div');
  div.className = tipo === 'success' ? 'success-message' : 'error-message';
  div.textContent = mensaje;

  const formContainer = document.querySelector('.right');
  const h2 = formContainer.querySelector('h2');
  if (h2 && h2.nextSibling) {
    formContainer.insertBefore(div, h2.nextSibling);
  } else {
    formContainer.insertBefore(div, formContainer.firstChild);
  }

  setTimeout(() => {
    if (div.parentNode) {
      div.remove();
    }
  }, 8000);
}

function mostrarError(mensaje) {
  mostrarAlerta(mensaje, 'error');
}

function mostrarExito(mensaje) {
  mostrarAlerta(mensaje, 'success');
}

function registrar(event) {
  if (event) {
    event.preventDefault();
  }

  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const btnRegistrar = document.getElementById('btnRegistrar');

  if (!nombre || nombre.length < 2) {
    mostrarError('El nombre debe tener al menos 2 caracteres');
    return;
  }

  if (!validarEmail(email)) {
    mostrarError('Por favor ingresa un correo electrónico válido');
    return;
  }

  if (!validarPassword(password)) {
    mostrarError(
      'La contraseña debe tener al menos 6 caracteres e incluir letras y números'
    );
    return;
  }

  if (btnRegistrar) {
    btnRegistrar.disabled = true;
    btnRegistrar.textContent = 'Creando cuenta...';
  }

  const resultado = window.WeeksoundStore.registrarUsuario({
    nombre,
    email,
    password,
  });

  if (resultado.ok) {
    mostrarExito('¡Cuenta creada correctamente! Redirigiendo a tu encuesta...');
    setTimeout(() => {
      window.location.href = './encuesta.html';
    }, 900);
  } else {
    if (btnRegistrar) {
      btnRegistrar.disabled = false;
      btnRegistrar.textContent = 'Crear Cuenta';
    }
    mostrarError(resultado.error || 'Error al registrar el usuario');
  }
}

function inicializarFormulario() {
  const form = document.getElementById('registerForm');
  if (!form || form.dataset.inicializado === 'true') {
    return;
  }
  form.dataset.inicializado = 'true';

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    registrar(event);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarFormulario);
} else {
  inicializarFormulario();
}
