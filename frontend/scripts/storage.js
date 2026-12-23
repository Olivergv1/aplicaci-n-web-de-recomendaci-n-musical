(function (global) {
  'use strict';

  const KEYS = {
    USUARIOS: 'weeksound_usuarios',
    SESION: 'usuario',
    ENCUESTA: 'respuestaEncuesta',
    HISTORIAL: 'weeksound_historial',
    FAVORITOS: 'weeksound_favoritos',
  };

  const DEFAULT_ENCUESTA = {
    edad: 22,
    categoria: 'música',
    estado_animo: 'feliz',
  };

  const DIAS_GENERO = {
    0: 'acústica',
    1: 'electrónica',
    2: 'rock',
    3: 'pop',
    4: 'reggaeton',
    5: 'baladas',
    6: 'vallenato',
  };

  const memoryFallback = new Map();

  function getItem(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (_) {
      return memoryFallback.has(key) ? memoryFallback.get(key) : null;
    }
  }

  function setItem(key, value) {
    try {
      global.localStorage.setItem(key, value);
    } catch (_) {
      memoryFallback.set(key, value);
    }
  }

  function removeItem(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (_) {
      memoryFallback.delete(key);
    }
  }

  function leerJSON(key, fallback) {
    try {
      const raw = getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function guardarJSON(key, value) {
    setItem(key, JSON.stringify(value));
  }

  function obtenerGeneroDelDia(fecha = new Date()) {
    return DIAS_GENERO[fecha.getDay()] || 'pop';
  }

  function inicializarUsuariosDemo() {
    const usuarios = leerJSON(KEYS.USUARIOS, null);
    if (!Array.isArray(usuarios) || usuarios.length === 0) {
      const demo = [
        {
          id: 1,
          nombre: 'Usuario Demo',
          email: 'demo@weeksound.com',
          password: 'demo123',
          fechaRegistro: new Date().toISOString(),
        },
      ];
      guardarJSON(KEYS.USUARIOS, demo);
      return demo;
    }
    return usuarios;
  }

  function registrarUsuario({ nombre, email, password }) {
    const nombreLimpio = (nombre || '').trim();
    const emailLimpio = (email || '').trim().toLowerCase();
    const clave = password || '';

    if (nombreLimpio.length < 2) {
      return {
        ok: false,
        error: 'El nombre debe tener al menos 2 caracteres.',
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)) {
      return {
        ok: false,
        error: 'Por favor ingresa un correo electrónico válido.',
      };
    }

    if (clave.length < 6) {
      return {
        ok: false,
        error: 'La contraseña debe tener al menos 6 caracteres.',
      };
    }

    const usuarios = inicializarUsuariosDemo();
    const existe = usuarios.some(
      (u) => (u.email || '').trim().toLowerCase() === emailLimpio
    );

    if (existe) {
      return {
        ok: false,
        error: 'Ya existe una cuenta registrada con ese correo electrónico.',
      };
    }

    const maxId = usuarios.reduce(
      (max, u) => (typeof u.id === 'number' && u.id > max ? u.id : max),
      0
    );

    const nuevoUsuario = {
      id: maxId + 1,
      nombre: nombreLimpio,
      email: emailLimpio,
      password: clave,
      fechaRegistro: new Date().toISOString(),
    };

    usuarios.push(nuevoUsuario);
    guardarJSON(KEYS.USUARIOS, usuarios);

    const sesion = {
      id: nuevoUsuario.id,
      nombre: nuevoUsuario.nombre,
      email: nuevoUsuario.email,
      esInvitado: false,
    };
    guardarJSON(KEYS.SESION, sesion);

    return { ok: true, usuario: sesion };
  }

  function iniciarSesion(email, password) {
    const emailLimpio = (email || '').trim().toLowerCase();
    const clave = password || '';

    const usuarios = inicializarUsuariosDemo();
    const encontrado = usuarios.find(
      (u) =>
        (u.email || '').trim().toLowerCase() === emailLimpio &&
        u.password === clave
    );

    if (!encontrado) {
      return {
        ok: false,
        error: 'Correo o contraseña incorrectos. Prueba con demo@weeksound.com / demo123.',
      };
    }

    const sesion = {
      id: encontrado.id,
      nombre: encontrado.nombre,
      email: encontrado.email,
      esInvitado: false,
    };
    guardarJSON(KEYS.SESION, sesion);

    return { ok: true, usuario: sesion };
  }

  function iniciarComoInvitado() {
    const invitado = {
      id: 0,
      nombre: 'Invitado',
      email: 'invitado@weeksound.local',
      esInvitado: true,
    };
    guardarJSON(KEYS.SESION, invitado);

    if (!getItem(KEYS.ENCUESTA)) {
      guardarJSON(KEYS.ENCUESTA, { ...DEFAULT_ENCUESTA });
    }

    return invitado;
  }

  function obtenerUsuario(autoInvitado = false) {
    const usuario = leerJSON(KEYS.SESION, null);
    if (usuario && typeof usuario === 'object' && usuario.nombre) {
      return usuario;
    }
    if (autoInvitado) {
      return iniciarComoInvitado();
    }
    return null;
  }

  function cerrarSesion() {
    removeItem(KEYS.SESION);
  }

  function tieneEncuestaGuardada() {
    const encuesta = leerJSON(KEYS.ENCUESTA, null);
    return Boolean(encuesta && encuesta.categoria && encuesta.estado_animo);
  }

  function obtenerEncuesta() {
    const encuesta = leerJSON(KEYS.ENCUESTA, null);
    if (
      encuesta &&
      typeof encuesta === 'object' &&
      encuesta.categoria &&
      encuesta.estado_animo
    ) {
      return {
        edad: Number(encuesta.edad) || DEFAULT_ENCUESTA.edad,
        categoria: String(encuesta.categoria).toLowerCase(),
        estado_animo: String(encuesta.estado_animo).toLowerCase(),
      };
    }
    return { ...DEFAULT_ENCUESTA };
  }

  function agregarAlHistorial({
    edad,
    categoria,
    estado_animo,
    generoRecomendado,
  }) {
    const usuario = obtenerUsuario(true);
    const historial = leerJSON(KEYS.HISTORIAL, []);
    const lista = Array.isArray(historial) ? historial : [];

    const entrada = {
      id: Date.now(),
      usuarioId: usuario.id,
      nombreUsuario: usuario.nombre,
      edad: Number(edad) || DEFAULT_ENCUESTA.edad,
      categoria: String(categoria || 'música').toLowerCase(),
      estado_animo: String(estado_animo || 'feliz').toLowerCase(),
      generoRecomendado: generoRecomendado || obtenerGeneroDelDia(),
      fecha: new Date().toISOString(),
    };

    lista.unshift(entrada);
    const recortado = lista.slice(0, 30);
    guardarJSON(KEYS.HISTORIAL, recortado);
    return entrada;
  }

  function guardarEncuesta({
    edad,
    categoria,
    estado_animo,
    generoRecomendado,
  }) {
    const datos = {
      edad: Number(edad) || DEFAULT_ENCUESTA.edad,
      categoria: String(categoria || 'música').toLowerCase(),
      estado_animo: String(estado_animo || 'feliz').toLowerCase(),
    };
    guardarJSON(KEYS.ENCUESTA, datos);
    agregarAlHistorial({
      ...datos,
      generoRecomendado: generoRecomendado || obtenerGeneroDelDia(),
    });
    return datos;
  }

  function actualizarEstadoAnimo(estado_animo, generoActual) {
    const actual = obtenerEncuesta();
    const actualizado = {
      ...actual,
      estado_animo: String(estado_animo || actual.estado_animo).toLowerCase(),
    };
    guardarJSON(KEYS.ENCUESTA, actualizado);
    agregarAlHistorial({
      ...actualizado,
      generoRecomendado: generoActual || obtenerGeneroDelDia(),
    });
    return actualizado;
  }

  function obtenerHistorial() {
    const historial = leerJSON(KEYS.HISTORIAL, []);
    return Array.isArray(historial) ? historial : [];
  }

  function limpiarHistorial() {
    guardarJSON(KEYS.HISTORIAL, []);
    return [];
  }

  function obtenerFavoritos() {
    const favs = leerJSON(KEYS.FAVORITOS, []);
    return Array.isArray(favs) ? favs : [];
  }

  function esFavorito(id) {
    if (!id) return false;
    return obtenerFavoritos().some((item) => String(item.id) === String(id));
  }

  function toggleFavorito(cancion) {
    if (!cancion || !cancion.id) {
      return { agregado: false, favoritos: obtenerFavoritos() };
    }
    const favoritos = obtenerFavoritos();
    const idx = favoritos.findIndex(
      (item) => String(item.id) === String(cancion.id)
    );
    let agregado = false;

    if (idx >= 0) {
      favoritos.splice(idx, 1);
    } else {
      favoritos.unshift({
        id: String(cancion.id),
        titulo: cancion.titulo || 'Canción sin título',
        artista: cancion.artista || 'Artista desconocido',
        genero: cancion.genero || obtenerGeneroDelDia(),
        estado_animo: cancion.estado_animo || obtenerEncuesta().estado_animo,
        previewUrl: cancion.previewUrl || '',
        artwork: cancion.artwork || '',
        fechaAgregado: new Date().toISOString(),
      });
      agregado = true;
    }

    guardarJSON(KEYS.FAVORITOS, favoritos);
    return { agregado, favoritos };
  }

  inicializarUsuariosDemo();

  global.WeeksoundStore = {
    KEYS,
    DIAS_GENERO,
    obtenerGeneroDelDia,
    registrarUsuario,
    iniciarSesion,
    iniciarComoInvitado,
    obtenerUsuario,
    cerrarSesion,
    tieneEncuestaGuardada,
    obtenerEncuesta,
    guardarEncuesta,
    actualizarEstadoAnimo,
    obtenerHistorial,
    limpiarHistorial,
    obtenerFavoritos,
    esFavorito,
    toggleFavorito,
  };
})(window);
