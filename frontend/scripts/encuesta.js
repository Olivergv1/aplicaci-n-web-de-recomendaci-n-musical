function mostrarAlertaEncuesta(mensaje, tipo) {
  const mensajePrevio = document.querySelector(
    '.error-message, .success-message'
  );
  if (mensajePrevio) {
    mensajePrevio.remove();
  }

  const div = document.createElement('div');
  div.className = tipo === 'success' ? 'success-message' : 'error-message';
  div.textContent = mensaje;

  const container = document.querySelector('.prestamo-container');
  const h2 = container.querySelector('h2');
  if (h2 && h2.nextSibling) {
    container.insertBefore(div, h2.nextSibling);
  } else {
    container.insertBefore(div, container.firstChild);
  }

  setTimeout(() => {
    if (div.parentNode) {
      div.remove();
    }
  }, 8000);
}

function mostrarError(mensaje) {
  mostrarAlertaEncuesta(mensaje, 'error');
}

function mostrarExito(mensaje) {
  mostrarAlertaEncuesta(mensaje, 'success');
}

function validarEncuesta(edad, categoria, estado_animo) {
  if (!edad || Number.isNaN(edad) || edad < 5 || edad > 120) {
    return 'Por favor ingresa una edad válida (entre 5 y 120 años)';
  }

  const categoriasValidas = ['música', 'vídeo'];
  if (!categoria || !categoriasValidas.includes(categoria.toLowerCase())) {
    return 'Por favor selecciona una categoría válida';
  }

  const estadosValidos = [
    'feliz',
    'triste',
    'pensativo',
    'energético',
    'confundido',
  ];
  if (!estado_animo || !estadosValidos.includes(estado_animo.toLowerCase())) {
    return 'Por favor selecciona un estado de ánimo válido';
  }

  return null;
}

function sincronizarPillsAnimo(valor) {
  const normalizado = (valor || '').toLowerCase();
  const pills = document.querySelectorAll('.mood-pill');
  pills.forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.mood === normalizado);
  });
}

function enviarEncuesta() {
  const usuario = window.WeeksoundStore.obtenerUsuario(true);

  const edad = parseInt(document.getElementById('edad').value, 10);
  const categoria = document.getElementById('categoria').value;
  const estado_animo = document.getElementById('estado_animo').value;

  const errorValidacion = validarEncuesta(edad, categoria, estado_animo);
  if (errorValidacion) {
    mostrarError(errorValidacion);
    return;
  }

  const btnEnviar = document.getElementById('btnEnviarEncuesta');
  if (btnEnviar) {
    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Preparando tu música...';
  }

  const generoHoy = window.WeeksoundStore.obtenerGeneroDelDia();
  window.WeeksoundStore.guardarEncuesta({
    edad,
    categoria,
    estado_animo,
    generoRecomendado: generoHoy,
  });

  mostrarExito(
    `¡Listo, ${usuario.nombre}! Preparando recomendaciones de ${generoHoy} para tu ánimo ${estado_animo}...`
  );

  setTimeout(() => {
    window.location.href = './reproductor.html';
  }, 750);
}

function inicializarEncuesta() {
  const usuario = window.WeeksoundStore.obtenerUsuario(true);
  const generoHoy = window.WeeksoundStore.obtenerGeneroDelDia();
  const diasSemana = [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
  ];
  const nombreDia = diasSemana[new Date().getDay()];

  const saludoEl = document.getElementById('saludoUsuario');
  if (saludoEl) {
    saludoEl.innerHTML = `Hola <strong>${usuario.nombre}</strong>. Hoy es <strong>${nombreDia}</strong> (género del día: <strong>${generoHoy}</strong>).`;
  }

  const selectAnimo = document.getElementById('estado_animo');
  const selectCategoria = document.getElementById('categoria');
  const inputEdad = document.getElementById('edad');

  if (window.WeeksoundStore.tieneEncuestaGuardada()) {
    const previa = window.WeeksoundStore.obtenerEncuesta();
    if (inputEdad && previa.edad) inputEdad.value = previa.edad;
    if (selectCategoria && previa.categoria)
      selectCategoria.value = previa.categoria;
    if (selectAnimo && previa.estado_animo) {
      selectAnimo.value = previa.estado_animo;
      sincronizarPillsAnimo(previa.estado_animo);
    }

    const linkDirecto = document.getElementById('linkReproductorDirecto');
    if (linkDirecto) {
      linkDirecto.style.display = 'inline-block';
    }
  }

  document.querySelectorAll('.mood-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const mood = pill.dataset.mood;
      if (selectAnimo) {
        selectAnimo.value = mood;
      }
      sincronizarPillsAnimo(mood);
    });
  });

  if (selectAnimo) {
    selectAnimo.addEventListener('change', () => {
      sincronizarPillsAnimo(selectAnimo.value);
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarEncuesta);
} else {
  inicializarEncuesta();
}
