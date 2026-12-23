// ========== ESTADO GLOBAL Y CATÁLOGOS ==========

let canciones = [];
let indiceActual = 0;
let audio = null;
let generoActual = '';
let estadoAnimoActual = 'feliz';
let cacheCanciones = {};
let solicitudCancionesId = 0;
let intervaloReloj = null;

// Variables para micrófono y reconocimiento
let micStream = null;
let micContext = null;
let micAnimFrame = null;
let micTimer = null;
let speechRecognitionInstance = null;

const DIAS_NOMBRES = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const DIAS_GENERO = {
  0: 'acústica',
  1: 'electrónica',
  2: 'rock',
  3: 'pop',
  4: 'reggaeton',
  5: 'baladas',
  6: 'vallenato',
};

const PORTADA_POR_DEFECTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="16" fill="#1b2a20"/><circle cx="60" cy="60" r="34" fill="#1db954" opacity="0.25"/><path d="M52 40v34a10 10 0 1 1-6-9V48l28-7v27a10 10 0 1 1-6-9V41z" fill="#1ed760"/></svg>'
  );

// Consultas optimizadas en iTunes Search API por (género, estado_animo)
const CONSULTAS_ITUNES = {
  reggaeton: {
    feliz: 'Bad Bunny Moscow Mule',
    triste: 'Bad Bunny Amorfoda',
    energético: 'Bad Bunny Titi Me Pregunto',
    pensativo: 'Bad Bunny Me Porto Bonito',
    confundido: 'Bad Bunny Yo Perreo Sola',
  },
  pop: {
    feliz: 'Dua Lipa Levitating',
    triste: 'Adele Someone Like You',
    energético: 'Taylor Swift Shake It Off',
    pensativo: 'Adele Hello',
    confundido: 'Nelly Furtado Say It Right',
  },
  rock: {
    feliz: 'Queen Dont Stop Me Now',
    triste: 'Linkin Park In The End',
    energético: 'Queen We Will Rock You',
    pensativo: 'Queen Bohemian Rhapsody',
    confundido: 'System Of A Down Chop Suey',
  },
  electrónica: {
    feliz: 'Avicii Wake Me Up',
    triste: 'Marshmello Alone',
    energético: 'Skrillex Bangarang',
    pensativo: 'Swedish House Mafia Dont You Worry Child',
    confundido: 'Daft Punk Instant Crush',
  },
  acústica: {
    feliz: 'Ed Sheeran Shape of You',
    triste: 'Ed Sheeran Photograph',
    energético: 'Vance Joy Riptide',
    pensativo: 'Ed Sheeran Thinking Out Loud',
    confundido: 'Ed Sheeran Perfect',
  },
  baladas: {
    feliz: 'John Legend All of Me',
    triste: 'Billie Eilish lovely',
    energético: 'Sam Smith Unholy',
    pensativo: 'Billie Eilish when the partys over',
    confundido: 'Wiz Khalifa See You Again',
  },
  vallenato: {
    feliz: 'Carlos Vives La Bicicleta',
    triste: 'Binomio de Oro Olvidala',
    energético: 'Silvestre Dangond Tu o Yo',
    pensativo: 'Carlos Vives La Tierra del Olvido',
    confundido: 'Binomio de Oro Si Tu Amor No Vuelve',
  },
};

// Catálogo curado de respaldo (funciona también sin internet con sintetizador Web Audio)
const CATALOGO_CURADO = {
  reggaeton: {
    feliz: [
      { titulo: 'Moscow Mule', artista: 'Bad Bunny', album: 'Un Verano Sin Ti' },
      { titulo: 'Dákiti', artista: 'Bad Bunny & Jhay Cortez', album: 'El Último Tour del Mundo' },
      { titulo: 'Provenza', artista: 'Karol G', album: 'Mañana Será Bonito' },
    ],
    triste: [
      { titulo: 'Amorfoda', artista: 'Bad Bunny', album: 'Single' },
      { titulo: 'La Canción', artista: 'J Balvin & Bad Bunny', album: 'Oasis' },
      { titulo: 'Tusa', artista: 'Karol G & Nicki Minaj', album: 'KG0516' },
    ],
    energético: [
      { titulo: 'Tití Me Preguntó', artista: 'Bad Bunny', album: 'Un Verano Sin Ti' },
      { titulo: 'Gasolina', artista: 'Daddy Yankee', album: 'Barrio Fino' },
      { titulo: 'Safaera', artista: 'Bad Bunny', album: 'YHLQMDLG' },
    ],
    pensativo: [
      { titulo: 'Me Porto Bonito', artista: 'Bad Bunny & Chencho Corleone', album: 'Un Verano Sin Ti' },
      { titulo: 'Yonaguni', artista: 'Bad Bunny', album: 'Single' },
      { titulo: 'Hawái', artista: 'Maluma', album: 'Papi Juancho' },
    ],
    confundido: [
      { titulo: 'Yo Perreo Sola', artista: 'Bad Bunny', album: 'YHLQMDLG' },
      { titulo: 'Efecto', artista: 'Bad Bunny', album: 'Un Verano Sin Ti' },
      { titulo: 'Bichota', artista: 'Karol G', album: 'KG0516' },
    ],
  },
  pop: {
    feliz: [
      { titulo: 'Levitating', artista: 'Dua Lipa', album: 'Future Nostalgia' },
      { titulo: 'Rolling in the Deep', artista: 'Adele', album: '21' },
      { titulo: 'Blinding Lights', artista: 'The Weeknd', album: 'After Hours' },
    ],
    triste: [
      { titulo: 'Someone Like You', artista: 'Adele', album: '21' },
      { titulo: 'Easy On Me', artista: 'Adele', album: '30' },
      { titulo: 'Drivers License', artista: 'Olivia Rodrigo', album: 'SOUR' },
    ],
    energético: [
      { titulo: 'Shake It Off', artista: 'Taylor Swift', album: '1989' },
      { titulo: 'Physical', artista: 'Dua Lipa', album: 'Future Nostalgia' },
      { titulo: 'Uptown Funk', artista: 'Mark Ronson ft. Bruno Mars', album: 'Uptown Special' },
    ],
    pensativo: [
      { titulo: 'Hello', artista: 'Adele', album: '25' },
      { titulo: 'Fix You', artista: 'Coldplay', album: 'X&Y' },
      { titulo: 'Viva La Vida', artista: 'Coldplay', album: 'Viva la Vida' },
    ],
    confundido: [
      { titulo: 'Say It Right', artista: 'Nelly Furtado', album: 'Loose' },
      { titulo: 'Anti-Hero', artista: 'Taylor Swift', album: 'Midnights' },
      { titulo: 'As It Was', artista: 'Harry Styles', album: "Harry's House" },
    ],
  },
  rock: {
    feliz: [
      { titulo: "Don't Stop Me Now", artista: 'Queen', album: 'Jazz' },
      { titulo: 'Mr. Brightside', artista: 'The Killers', album: 'Hot Fuss' },
      { titulo: 'I Gotta Feeling', artista: 'Queen / Classic Rock', album: 'Greatest Hits' },
    ],
    triste: [
      { titulo: 'In The End', artista: 'Linkin Park', album: 'Hybrid Theory' },
      { titulo: 'Nothing Else Matters', artista: 'Metallica', album: 'Metallica' },
      { titulo: 'Creep', artista: 'Radiohead', album: 'Pablo Honey' },
    ],
    energético: [
      { titulo: 'We Will Rock You', artista: 'Queen', album: 'News of the World' },
      { titulo: 'Thunderstruck', artista: 'AC/DC', album: 'The Razors Edge' },
      { titulo: 'Smells Like Teen Spirit', artista: 'Nirvana', album: 'Nevermind' },
    ],
    pensativo: [
      { titulo: 'Bohemian Rhapsody', artista: 'Queen', album: 'A Night at the Opera' },
      { titulo: 'Stairway to Heaven', artista: 'Led Zeppelin', album: 'Led Zeppelin IV' },
      { titulo: 'Hotel California', artista: 'Eagles', album: 'Hotel California' },
    ],
    confundido: [
      { titulo: 'Chop Suey!', artista: 'System Of A Down', album: 'Toxicity' },
      { titulo: 'Numb', artista: 'Linkin Park', album: 'Meteora' },
      { titulo: 'Seven Nation Army', artista: 'The White Stripes', album: 'Elephant' },
    ],
  },
  electrónica: {
    feliz: [
      { titulo: 'Wake Me Up', artista: 'Avicii', album: 'True' },
      { titulo: 'Summer', artista: 'Calvin Harris', album: 'Motion' },
      { titulo: 'Waiting For Love', artista: 'Avicii', album: 'Stories' },
    ],
    triste: [
      { titulo: 'Alone', artista: 'Marshmello', album: 'Single' },
      { titulo: 'Faded', artista: 'Alan Walker', album: 'Different World' },
      { titulo: 'Happier', artista: 'Marshmello & Bastille', album: 'Single' },
    ],
    energético: [
      { titulo: 'Bangarang', artista: 'Skrillex', album: 'Bangarang EP' },
      { titulo: 'Animals', artista: 'Martin Garrix', album: 'Gold Skies' },
      { titulo: 'Titanium', artista: 'David Guetta ft. Sia', album: 'Nothing but the Beat' },
    ],
    pensativo: [
      { titulo: "Don't You Worry Child", artista: 'Swedish House Mafia', album: 'Until Now' },
      { titulo: 'Midnight City', artista: 'M83', album: "Hurry Up, We're Dreaming" },
      { titulo: 'Clarity', artista: 'Zedd ft. Foxes', album: 'Clarity' },
    ],
    confundido: [
      { titulo: 'Scary Monsters And Nice Sprites', artista: 'Skrillex', album: 'EP' },
      { titulo: 'Instant Crush', artista: 'Daft Punk', album: 'Random Access Memories' },
      { titulo: 'Get Lucky', artista: 'Daft Punk', album: 'Random Access Memories' },
    ],
  },
  acústica: {
    feliz: [
      { titulo: 'Shape of You (Acoustic)', artista: 'Ed Sheeran', album: 'Divide' },
      { titulo: "I'm Yours", artista: 'Jason Mraz', album: 'We Sing. We Dance.' },
      { titulo: 'Better Together', artista: 'Jack Johnson', album: 'In Between Dreams' },
    ],
    triste: [
      { titulo: 'Photograph', artista: 'Ed Sheeran', album: 'Multiply' },
      { titulo: 'The A Team', artista: 'Ed Sheeran', album: 'Plus' },
      { titulo: 'Skinny Love', artista: 'Bon Iver', album: 'For Emma, Forever Ago' },
    ],
    energético: [
      { titulo: 'Riptide', artista: 'Vance Joy', album: 'Dream Your Life Away' },
      { titulo: 'One Day / Reckoning Song', artista: 'Asaf Avidan', album: 'The Reckoning' },
      { titulo: 'Ho Hey', artista: 'The Lumineers', album: 'The Lumineers' },
    ],
    pensativo: [
      { titulo: 'Thinking Out Loud', artista: 'Ed Sheeran', album: 'Multiply' },
      { titulo: 'Hallelujah', artista: 'Jeff Buckley', album: 'Grace' },
      { titulo: 'Blackbird', artista: 'The Beatles', album: 'The White Album' },
    ],
    confundido: [
      { titulo: 'Perfect', artista: 'Ed Sheeran', album: 'Divide' },
      { titulo: 'Fast Car', artista: 'Tracy Chapman', album: 'Tracy Chapman' },
      { titulo: 'Tenerife Sea', artista: 'Ed Sheeran', album: 'Multiply' },
    ],
  },
  baladas: {
    feliz: [
      { titulo: 'All of Me', artista: 'John Legend', album: 'Love in the Future' },
      { titulo: 'Just the Way You Are', artista: 'Bruno Mars', album: 'Doo-Wops & Hooligans' },
      { titulo: 'Solamente Tú', artista: 'Pablo Alborán', album: 'Pablo Alborán' },
    ],
    triste: [
      { titulo: 'lovely', artista: 'Billie Eilish & Khalid', album: '13 Reasons Why' },
      { titulo: 'Stay With Me', artista: 'Sam Smith', album: 'In the Lonely Hour' },
      { titulo: 'Corre!', artista: 'Jesse & Joy', album: '¿Con Quién Se Queda el Perro?' },
    ],
    energético: [
      { titulo: 'bad guy', artista: 'Billie Eilish', album: 'WHEN WE ALL FALL ASLEEP' },
      { titulo: 'Rolling in the Deep', artista: 'Adele', album: '21' },
      { titulo: 'Culpable o No', artista: 'Luis Miguel', album: 'Busca Una Mujer' },
    ],
    pensativo: [
      { titulo: "when the party's over", artista: 'Billie Eilish', album: 'WHEN WE ALL FALL ASLEEP' },
      { titulo: 'Ocean Eyes', artista: 'Billie Eilish', album: 'Dont Smile at Me' },
      { titulo: 'La Incondicional', artista: 'Luis Miguel', album: 'Busca Una Mujer' },
    ],
    confundido: [
      { titulo: 'See You Again', artista: 'Wiz Khalifa ft. Charlie Puth', album: 'Furious 7' },
      { titulo: 'Dusk Till Dawn', artista: 'ZAYN ft. Sia', album: 'Icarus Falls' },
      { titulo: 'Por Debajo de la Mesa', artista: 'Luis Miguel', album: 'Romances' },
    ],
  },
  vallenato: {
    feliz: [
      { titulo: 'La Bicicleta', artista: 'Carlos Vives & Ana Mena', album: 'Vives' },
      { titulo: 'Volví a Nacer', artista: 'Carlos Vives', album: 'Corazón Profundo' },
      { titulo: 'Cásate Conmigo', artista: 'Silvestre Dangond', album: 'Gente Valiente' },
    ],
    triste: [
      { titulo: 'Olvídala', artista: 'Binomio de Oro de América', album: 'Más Cercano Que Nunca' },
      { titulo: 'Los Caminos de la Vida', artista: 'Los Diablitos', album: 'Tocando el Cielo' },
      { titulo: 'Hoja en Blanco', artista: 'Omar Geles', album: 'Clásicos Vallenatos' },
    ],
    energético: [
      { titulo: 'Tú o Yo', artista: 'Silvestre Dangond & Carlos Vives', album: 'Vallenato' },
      { titulo: 'Las Locuras Mías', artista: 'Silvestre Dangond', album: 'Las Locuras Mías' },
      { titulo: 'La Gota Fría', artista: 'Carlos Vives', album: 'Clásicos de la Provincia' },
    ],
    pensativo: [
      { titulo: 'La Tierra del Olvido', artista: 'Carlos Vives', album: 'La Tierra del Olvido' },
      { titulo: 'Sin Saber Qué Me Espera', artista: 'Diomedes Díaz', album: 'Clásicos' },
      { titulo: 'Tarde Lo Conocí', artista: 'Patricia Teherán', album: 'Con Alma' },
    ],
    confundido: [
      { titulo: 'Si Tu Amor No Vuelve', artista: 'Binomio de Oro de América', album: 'Éxitos' },
      { titulo: 'Niña Bonita', artista: 'Binomio de Oro de América', album: 'Que Viva el Vallenato' },
      { titulo: 'Ilusiones', artista: 'Diomedes Díaz', album: 'Vallenato' },
    ],
  },
};

// Catálogo verificado de 35 videos de YouTube (sin IDs rotos ni playlists inválidas)
const videosEstaticos = {
  reggaeton: {
    feliz: {
      videoId: 'p38WgakuYDo',
      title: 'Bad Bunny - Moscow Mule',
      channel: 'Bad Bunny',
    },
    triste: {
      videoId: 'kLpH1nSLJSs',
      title: 'Bad Bunny - Amorfoda',
      channel: 'Bad Bunny',
    },
    energético: {
      videoId: 'Cr8K88UcO0s',
      title: 'Bad Bunny - Tití Me Preguntó',
      channel: 'Bad Bunny',
    },
    pensativo: {
      videoId: 'saGYMhApaH8',
      title: 'Bad Bunny ft. Chencho Corleone - Me Porto Bonito',
      channel: 'Bad Bunny',
    },
    confundido: {
      videoId: 'GtSRKwDCaZM',
      title: 'Bad Bunny - Yo Perreo Sola',
      channel: 'Bad Bunny',
    },
  },
  pop: {
    feliz: {
      videoId: 'rYEDA3JcQqw',
      title: 'Adele - Rolling in the Deep',
      channel: 'Adele',
    },
    triste: {
      videoId: 'hLQl3WQQoQ0',
      title: 'Adele - Someone Like You',
      channel: 'Adele',
    },
    energético: {
      videoId: '3tmd-ClpJxA',
      title: 'Taylor Swift - Look What You Made Me Do',
      channel: 'Taylor Swift',
    },
    pensativo: {
      videoId: 'YQHsXMglC9A',
      title: 'Adele - Hello',
      channel: 'Adele',
    },
    confundido: {
      videoId: '6JnGBs88sL0',
      title: 'Nelly Furtado - Say It Right',
      channel: 'NellyFurtadoVEVO',
    },
  },
  rock: {
    feliz: {
      videoId: 'HgzGwKwLmgM',
      title: "Queen - Don't Stop Me Now",
      channel: 'Queen Official',
    },
    triste: {
      videoId: 'eVTXPUF4Oz4',
      title: 'Linkin Park - In The End',
      channel: 'Linkin Park',
    },
    energético: {
      videoId: '-tJYN-eG1zk',
      title: 'Queen - We Will Rock You',
      channel: 'Queen Official',
    },
    pensativo: {
      videoId: 'fJ9rUzIMcZQ',
      title: 'Queen - Bohemian Rhapsody',
      channel: 'Queen Official',
    },
    confundido: {
      videoId: 'CSvFpBOe8eY',
      title: 'System Of A Down - Chop Suey!',
      channel: 'systemofadownVEVO',
    },
  },
  electrónica: {
    feliz: {
      videoId: 'IcrbM1l_BoI',
      title: 'Avicii - Wake Me Up',
      channel: 'AviciiOfficialVEVO',
    },
    triste: {
      videoId: 'ALZHF5UqnU4',
      title: 'Marshmello - Alone',
      channel: 'Marshmello',
    },
    energético: {
      videoId: 'YJVmu6yttiw',
      title: 'Skrillex - Bangarang feat. Sirah',
      channel: 'Skrillex',
    },
    pensativo: {
      videoId: '1y6smkh6c-0',
      title: "Swedish House Mafia - Don't You Worry Child",
      channel: 'SHMVEVO',
    },
    confundido: {
      videoId: 'WSeNSzJ2-Jw',
      title: 'Skrillex - Scary Monsters And Nice Sprites',
      channel: 'Skrillex',
    },
  },
  acústica: {
    feliz: {
      videoId: 'JGwWNGJdvx8',
      title: 'Ed Sheeran - Shape of You',
      channel: 'Ed Sheeran',
    },
    triste: {
      videoId: 'nSDgHBxUbVQ',
      title: 'Ed Sheeran - Photograph',
      channel: 'Ed Sheeran',
    },
    energético: {
      videoId: 'KRAMNWzfjcg',
      title: 'Asaf Avidan - One Day / Reckoning Song',
      channel: 'wankelmutVEVO',
    },
    pensativo: {
      videoId: 'lp-EO5I60KA',
      title: 'Ed Sheeran - Thinking Out Loud',
      channel: 'Ed Sheeran',
    },
    confundido: {
      videoId: '2Vv-BfVoq4g',
      title: 'Ed Sheeran - Perfect',
      channel: 'Ed Sheeran',
    },
  },
  baladas: {
    feliz: {
      videoId: '450p7goxZqg',
      title: 'John Legend - All of Me',
      channel: 'johnlegendVEVO',
    },
    triste: {
      videoId: 'V1Pl8CzNzCw',
      title: 'Billie Eilish, Khalid - lovely',
      channel: 'BillieEilishVEVO',
    },
    energético: {
      videoId: 'DyDfgMOUjCI',
      title: 'Billie Eilish - bad guy',
      channel: 'BillieEilishVEVO',
    },
    pensativo: {
      videoId: 'pbMwTqkKSps',
      title: "Billie Eilish - when the party's over",
      channel: 'BillieEilishVEVO',
    },
    confundido: {
      videoId: 'RgKAFK5djSk',
      title: 'Wiz Khalifa - See You Again ft. Charlie Puth',
      channel: 'Wiz Khalifa Music',
    },
  },
  vallenato: {
    feliz: {
      videoId: 'TMp6_9RVx10',
      title: 'Carlos Vives & Ana Mena - La Bicicleta',
      channel: 'Carlos Vives',
    },
    triste: {
      videoId: 'yry3rgGlRUw',
      title: 'Binomio De Oro De América - Olvídala',
      channel: 'Codiscos',
    },
    energético: {
      videoId: 'sC4AZZV4dho',
      title: 'Silvestre Dangond, Carlos Vives - Tú o Yo',
      channel: 'SilvestreDangondVEVO',
    },
    pensativo: {
      videoId: '-QkmEVNA-fo',
      title: 'Carlos Vives - La Tierra del Olvido',
      channel: 'Carlos Vives',
    },
    confundido: {
      videoId: 'rBYTilqGJZA',
      title: 'Binomio De Oro De América - Si Tu Amor No Vuelve',
      channel: 'Codiscos',
    },
  },
};

// ========== SINTETIZADOR WEB AUDIO (RESPALDO OFFLINE) ==========

const SintetizadorWeeksound = (function () {
  let ctx = null;
  let stepTimer = null;
  let stepIndex = 0;
  let activo = false;

  const PERFILES_ANIMO = {
    feliz: {
      bpm: 118,
      onda: 'triangle',
      notas: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 440.0, 523.25],
    },
    energético: {
      bpm: 132,
      onda: 'sawtooth',
      notas: [220.0, 261.63, 329.63, 440.0, 329.63, 440.0, 493.88, 523.25],
    },
    pensativo: {
      bpm: 78,
      onda: 'sine',
      notas: [220.0, 261.63, 329.63, 392.0, 349.23, 329.63, 293.66, 261.63],
    },
    triste: {
      bpm: 64,
      onda: 'sine',
      notas: [220.0, 246.94, 261.63, 329.63, 293.66, 261.63, 246.94, 196.0],
    },
    confundido: {
      bpm: 96,
      onda: 'triangle',
      notas: [246.94, 293.66, 369.99, 440.0, 329.63, 392.0, 311.13, 293.66],
    },
  };

  function asegurarContexto() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tocarNota(freq, tipoOnda, duracionSeg) {
    const audioCtx = asegurarContexto();
    if (!audioCtx) return;

    const ahora = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const oscArmonico = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = tipoOnda;
    osc.frequency.setValueAtTime(freq, ahora);

    oscArmonico.type = 'sine';
    oscArmonico.frequency.setValueAtTime(freq * 0.5, ahora);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(tipoOnda === 'sawtooth' ? 1200 : 2000, ahora);

    gain.gain.setValueAtTime(0.001, ahora);
    gain.gain.exponentialRampToValueAtTime(0.09, ahora + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + duracionSeg);

    osc.connect(filter);
    oscArmonico.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(ahora);
    oscArmonico.start(ahora);
    osc.stop(ahora + duracionSeg + 0.02);
    oscArmonico.stop(ahora + duracionSeg + 0.02);
  }

  function iniciar(estadoAnimo) {
    detener();
    const perfil = PERFILES_ANIMO[estadoAnimo] || PERFILES_ANIMO.feliz;
    const intervaloMs = Math.round((60 / perfil.bpm) * 1000 * 0.5);
    activo = true;
    stepIndex = 0;

    const ejecutarPaso = () => {
      if (!activo) return;
      const nota = perfil.notas[stepIndex % perfil.notas.length];
      tocarNota(nota, perfil.onda, intervaloMs / 1000);
      stepIndex += 1;
    };

    ejecutarPaso();
    stepTimer = setInterval(ejecutarPaso, intervaloMs);
    actualizarIndicadorReproduccion(true);
  }

  function detener() {
    activo = false;
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
    actualizarIndicadorReproduccion(false);
  }

  function estaActivo() {
    return activo;
  }

  return {
    iniciar,
    detener,
    estaActivo,
  };
})();

// ========== NOTIFICACIONES Y RELOJ ==========

function mostrarNotificacion(mensaje, tipo = 'info') {
  const colors = {
    info: '#3b82f6',
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#e22134',
  };

  const previa = document.querySelector('.ws-toast');
  if (previa) previa.remove();

  const notifDiv = document.createElement('div');
  notifDiv.className = 'ws-toast';
  notifDiv.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: ${colors[tipo] || colors.info};
    color: #ffffff;
    padding: 12px 18px;
    border-radius: 10px;
    z-index: 10000;
    max-width: 340px;
    font-size: 0.88rem;
    font-weight: 600;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
  `;
  notifDiv.textContent = mensaje;
  document.body.appendChild(notifDiv);

  setTimeout(() => {
    if (notifDiv.parentNode) {
      notifDiv.remove();
    }
  }, 3500);
}

function mostrarError(mensaje) {
  mostrarNotificacion(mensaje, 'error');
}

function iniciarReloj() {
  actualizarReloj();
  if (!intervaloReloj) {
    intervaloReloj = setInterval(actualizarReloj, 1000);
  }
}

function actualizarReloj() {
  const ahora = new Date();
  const nombreDia = DIAS_NOMBRES[ahora.getDay()];
  const hora = ahora.getHours().toString().padStart(2, '0');
  const minutos = ahora.getMinutes().toString().padStart(2, '0');

  const diaEl = document.getElementById('dia');
  const horaEl = document.getElementById('hora');
  if (diaEl) diaEl.textContent = nombreDia;
  if (horaEl) horaEl.textContent = `${hora}:${minutos}`;
}

function obtenerDiaNombre(dia) {
  return DIAS_NOMBRES[dia] || 'Hoy';
}

function capitalizar(texto) {
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function actualizarIndicadorReproduccion(reproduciendo) {
  const vis = document.getElementById('visualizadorAudio');
  if (vis) {
    vis.classList.toggle('playing', Boolean(reproduciendo));
  }
}

// ========== SÍNTESIS DE VOZ ==========

function voz() {
  const textoEl = document.getElementById('texto');
  const mensaje = textoEl ? textoEl.textContent.trim() : '';
  if (!mensaje) return;

  if (!('speechSynthesis' in window)) {
    mostrarNotificacion('Tu navegador no soporta síntesis de voz', 'warning');
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(mensaje);
    utterance.lang = 'es-ES';
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  } catch (error) {
    console.warn('Error en síntesis de voz:', error);
  }
}

// ========== MOTOR DE CANCIONES (ITUNES SEARCH + RESPALDO CURADO) ==========

function construirPistasCuradas(genero, estadoAnimo) {
  const lista =
    (CATALOGO_CURADO[genero] && CATALOGO_CURADO[genero][estadoAnimo]) ||
    CATALOGO_CURADO.pop.feliz;

  return lista.map((item, idx) => ({
    id: `curada-${genero}-${estadoAnimo}-${idx}`,
    titulo: item.titulo,
    artista: item.artista,
    album: item.album,
    genero,
    estado_animo: estadoAnimo,
    previewUrl: '',
    artwork: PORTADA_POR_DEFECTO,
    esSintetizado: true,
  }));
}

function asegurarHttps(url) {
  if (!url) return '';
  return String(url).replace(/^http:\/\//i, 'https://');
}

async function fetchConTimeout(url, timeoutMs = 8000) {
  if (typeof AbortController !== 'function') {
    return fetch(url);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function normalizarTrackItunes(track, genero, estadoAnimo) {
  const previewHttps = asegurarHttps(track.previewUrl);
  const artworkBase = asegurarHttps(track.artworkUrl100);
  const artwork = artworkBase
    ? artworkBase.replace('100x100bb', '300x300bb')
    : PORTADA_POR_DEFECTO;

  return {
    id: `itunes-${track.trackId || Math.random().toString(36).slice(2)}`,
    titulo: track.trackName || 'Canción sin título',
    artista: track.artistName || 'Artista desconocido',
    album: track.collectionName || '',
    genero: genero || inferirGeneroDesdeItunes(track.primaryGenreName),
    estado_animo: estadoAnimo || estadoAnimoActual,
    previewUrl: previewHttps,
    artwork,
    esSintetizado: !previewHttps,
  };
}

async function cargarCanciones(genero, estadoAnimo = estadoAnimoActual, autoReproducir = false) {
  if (!genero) {
    mostrarError('Género no especificado');
    return;
  }

  const solicitudId = ++solicitudCancionesId;
  const cacheKey = `${genero}::${estadoAnimo}`;

  const tituloEl = document.getElementById('tituloCancion');
  const artistaEl = document.getElementById('artistaCancion');
  if (tituloEl) tituloEl.textContent = `Buscando ${capitalizar(genero)} (${estadoAnimo})...`;
  if (artistaEl) artistaEl.textContent = 'Cargando recomendaciones musicales...';

  if (cacheCanciones[cacheKey] && cacheCanciones[cacheKey].length > 0) {
    canciones = cacheCanciones[cacheKey];
    indiceActual = 0;
    renderizarListaCanciones();
    seleccionarPistaActual(autoReproducir);
    return;
  }

  const consulta =
    (CONSULTAS_ITUNES[genero] && CONSULTAS_ITUNES[genero][estadoAnimo]) ||
    `${genero} ${estadoAnimo} music`;

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
      consulta
    )}&media=music&entity=song&limit=8`;
    const res = await fetchConTimeout(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();

    if (solicitudId !== solicitudCancionesId) return;

    const tracksConPreview = Array.isArray(data.results)
      ? data.results.filter((t) => Boolean(t.previewUrl))
      : [];

    if (tracksConPreview.length > 0) {
      canciones = tracksConPreview.map((t) =>
        normalizarTrackItunes(t, genero, estadoAnimo)
      );
      cacheCanciones[cacheKey] = canciones;
    } else {
      canciones = construirPistasCuradas(genero, estadoAnimo);
    }
  } catch (err) {
    if (solicitudId !== solicitudCancionesId) return;
    console.warn('Usando catálogo curado local (sin conexión a iTunes):', err.message);
    canciones = construirPistasCuradas(genero, estadoAnimo);
  }

  indiceActual = 0;
  renderizarListaCanciones();
  seleccionarPistaActual(autoReproducir);
}

function renderizarListaCanciones() {
  const listaEl = document.getElementById('listaCanciones');
  const contadorEl = document.getElementById('contadorPistas');
  if (contadorEl) contadorEl.textContent = String(canciones.length);
  if (!listaEl) return;

  listaEl.innerHTML = '';

  if (canciones.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'No hay pistas disponibles en este momento.';
    listaEl.appendChild(empty);
    return;
  }

  canciones.forEach((pista, index) => {
    const li = document.createElement('li');
    li.className = `track-item ${index === indiceActual ? 'active' : ''}`;
    li.addEventListener('click', () => {
      indiceActual = index;
      seleccionarPistaActual(true);
    });

    const left = document.createElement('div');
    left.className = 'track-item-info';

    const img = document.createElement('img');
    img.className = 'track-item-img';
    img.src = pista.artwork || PORTADA_POR_DEFECTO;
    img.alt = pista.titulo;
    img.onerror = () => {
      img.onerror = null;
      img.src = PORTADA_POR_DEFECTO;
    };

    const textWrap = document.createElement('div');
    textWrap.className = 'track-item-text';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'track-item-title';
    titleSpan.textContent = pista.titulo;

    const artistSpan = document.createElement('span');
    artistSpan.className = 'track-item-artist';
    artistSpan.textContent = pista.artista;

    textWrap.appendChild(titleSpan);
    textWrap.appendChild(artistSpan);
    left.appendChild(img);
    left.appendChild(textWrap);

    const tag = document.createElement('span');
    tag.className = 'track-item-tag';
    tag.textContent = pista.esSintetizado ? '🎹 Synth' : '▶ Preview';

    li.appendChild(left);
    li.appendChild(tag);
    listaEl.appendChild(li);
  });
}

function seleccionarPistaActual(autoReproducir = false) {
  if (canciones.length === 0) return;

  const pista = canciones[indiceActual];
  const portadaEl = document.getElementById('portadaCancion');
  const tituloEl = document.getElementById('tituloCancion');
  const artistaEl = document.getElementById('artistaCancion');
  const badgeEl = document.getElementById('badgePista');
  const badgeSynth = document.getElementById('badgeSintetizador');

  if (portadaEl) portadaEl.src = pista.artwork || PORTADA_POR_DEFECTO;
  if (tituloEl) tituloEl.textContent = pista.titulo;
  if (artistaEl) {
    artistaEl.textContent = pista.album
      ? `${pista.artista} — ${pista.album}`
      : pista.artista;
  }
  if (badgeEl) {
    badgeEl.textContent = `${capitalizar(pista.genero || generoActual)} • ${capitalizar(
      pista.estado_animo || estadoAnimoActual
    )}`;
  }

  renderizarListaCanciones();
  actualizarBotonFavoritoActual();

  if (pista.previewUrl && !pista.esSintetizado) {
    SintetizadorWeeksound.detener();
    if (badgeSynth) badgeSynth.style.display = 'none';

    if (audio) {
      if (audio.src !== pista.previewUrl) {
        audio.src = pista.previewUrl;
      }
      if (autoReproducir) {
        audio.play().catch((err) => {
          console.info('Reproducción automática bloqueada por navegador:', err.message);
        });
      }
    }
  } else {
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (badgeSynth) badgeSynth.style.display = 'inline-block';
    if (autoReproducir) {
      SintetizadorWeeksound.iniciar(pista.estado_animo || estadoAnimoActual);
    } else {
      SintetizadorWeeksound.detener();
    }
  }
}

function reproducirCancion() {
  seleccionarPistaActual(true);
}

function reproducir() {
  if (canciones.length === 0) return;
  const pista = canciones[indiceActual];
  if (pista && pista.previewUrl && !pista.esSintetizado && audio) {
    SintetizadorWeeksound.detener();
    if (!audio.src) {
      audio.src = pista.previewUrl;
    }
    audio.play().catch(() => {
      mostrarNotificacion('Presiona ▶ en el reproductor para iniciar el audio', 'info');
    });
  } else {
    if (audio) audio.pause();
    const badgeSynth = document.getElementById('badgeSintetizador');
    if (badgeSynth) badgeSynth.style.display = 'inline-block';
    SintetizadorWeeksound.iniciar(estadoAnimoActual);
  }
}

function pausar() {
  if (audio) {
    audio.pause();
  }
  SintetizadorWeeksound.detener();
  actualizarIndicadorReproduccion(false);
}

function siguienteCancion() {
  if (canciones.length === 0) return;
  indiceActual = (indiceActual + 1) % canciones.length;
  seleccionarPistaActual(true);
}

function anteriorCancion() {
  if (canciones.length === 0) return;
  indiceActual = (indiceActual - 1 + canciones.length) % canciones.length;
  seleccionarPistaActual(true);
}

function cancionAleatoria() {
  if (canciones.length <= 1) {
    reproducir();
    return;
  }
  let nuevo = indiceActual;
  while (nuevo === indiceActual) {
    nuevo = Math.floor(Math.random() * canciones.length);
  }
  indiceActual = nuevo;
  seleccionarPistaActual(true);
}

function reproducirModoSintetizador() {
  if (audio) audio.pause();
  const badgeSynth = document.getElementById('badgeSintetizador');
  if (badgeSynth) badgeSynth.style.display = 'inline-block';

  if (SintetizadorWeeksound.estaActivo()) {
    SintetizadorWeeksound.detener();
    mostrarNotificacion('Melodía ambiental pausada', 'info');
  } else {
    SintetizadorWeeksound.iniciar(estadoAnimoActual);
    mostrarNotificacion(
      `🎹 Reproduciendo melodía Web Audio para ánimo ${estadoAnimoActual}`,
      'success'
    );
  }
}

// ========== RECOMENDACIÓN, GÉNEROS Y ESTADO DE ÁNIMO ==========

function actualizarUIEncabezadoYControles() {
  const usuario = window.WeeksoundStore.obtenerUsuario(true);
  const badgeUsuario = document.getElementById('badgeUsuario');
  const badgeAnimo = document.getElementById('badgeAnimo');
  const generoEl = document.getElementById('genero');

  if (badgeUsuario) {
    badgeUsuario.textContent = usuario.esInvitado
      ? `👤 ${usuario.nombre} (Invitado)`
      : `👤 ${usuario.nombre}`;
  }

  if (badgeAnimo) {
    badgeAnimo.textContent = `Ánimo: ${capitalizar(estadoAnimoActual)}`;
  }

  if (generoEl) {
    generoEl.textContent = `Estas escuchando: ${capitalizar(generoActual)}`;
  }

  document.querySelectorAll('.mood-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mood === estadoAnimoActual);
  });

  document.querySelectorAll('.genre-buttons button[data-genre]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.genre === generoActual);
  });
}

function actualizarRecomendacionUI(esCambioManualGenero = false) {
  const usuario = window.WeeksoundStore.obtenerUsuario(true);
  const datos = window.WeeksoundStore.obtenerEncuesta();
  const dia = new Date().getDay();
  const categoria = datos.categoria || 'música';
  const estado_animo = estadoAnimoActual || datos.estado_animo || 'feliz';

  const texto = esCambioManualGenero
    ? `${usuario.nombre}, estás escuchando ${generoActual} adaptado a tu estado de ánimo ${estado_animo} (${categoria}).`
    : `Hoy es ${obtenerDiaNombre(dia)}. ${usuario.nombre}, te recomendamos ${generoActual} para un estado de ánimo ${estado_animo} en formato ${categoria}.`;

  const textoEl = document.getElementById('texto');
  const resultadoEl = document.getElementById('resultado');
  if (textoEl) textoEl.textContent = texto;
  if (resultadoEl) resultadoEl.style.display = 'block';

  const linkSpotify = document.getElementById('linkSpotify');
  if (linkSpotify) {
    linkSpotify.href = `https://open.spotify.com/search/${encodeURIComponent(
      `${generoActual} ${estado_animo}`
    )}`;
  }

  const linkYouTube = document.getElementById('linkYouTube');
  if (linkYouTube) {
    linkYouTube.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      `${generoActual} ${estado_animo} playlist`
    )}`;
  }
}

function mostrarRecomendacion() {
  actualizarRecomendacionUI(false);
  voz();
}

function cambiarGenero(generoManual = null) {
  const dia = new Date().getDay();
  const esManual = Boolean(generoManual);
  generoActual = generoManual || DIAS_GENERO[dia];

  actualizarUIEncabezadoYControles();
  actualizarRecomendacionUI(esManual);
  cargarCanciones(generoActual, estadoAnimoActual, true);

  const videoSection = document.getElementById('videoRecomendado');
  if (videoSection && videoSection.style.display !== 'none') {
    mostrarVideoRecomendado(false);
  }
}

function cambiarEstadoAnimo(nuevoAnimo) {
  if (!nuevoAnimo) return;
  estadoAnimoActual = nuevoAnimo.toLowerCase();
  window.WeeksoundStore.actualizarEstadoAnimo(estadoAnimoActual, generoActual);

  actualizarUIEncabezadoYControles();
  actualizarRecomendacionUI(false);
  renderizarHistorial();
  cargarCanciones(generoActual, estadoAnimoActual, true);

  const videoSection = document.getElementById('videoRecomendado');
  if (videoSection && videoSection.style.display !== 'none') {
    mostrarVideoRecomendado(false);
  }

  mostrarNotificacion(`Estado de ánimo actualizado a: ${capitalizar(estadoAnimoActual)}`, 'success');
}

function desplegar() {
  const resultadoEl = document.getElementById('resultado');
  if (resultadoEl) {
    resultadoEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function salir() {
  SintetizadorWeeksound.detener();
  if (audio) audio.pause();
  window.WeeksoundStore.cerrarSesion();
  window.location.href = './index.html';
}

// ========== SISTEMA DE VIDEO YOUTUBE VERIFICADO ==========

function mostrarVideoRecomendado(hacerScroll = true) {
  const datos = window.WeeksoundStore.obtenerEncuesta();
  const estado_animo = estadoAnimoActual || datos.estado_animo || 'feliz';
  const dia = new Date().getDay();
  const genero = generoActual || DIAS_GENERO[dia];

  const videoData = videosEstaticos[genero]?.[estado_animo];
  if (!videoData) {
    mostrarError(`No hay video disponible para ${genero} - ${estado_animo}`);
    return;
  }

  const videoSection = document.getElementById('videoRecomendado');
  if (!videoSection) return;

  videoSection.style.display = 'block';

  const iframe = document.getElementById('youtubePlayer');
  if (iframe) {
    iframe.src = `https://www.youtube.com/embed/${videoData.videoId}?rel=0`;
  }

  const titleEl = document.getElementById('videoTitle');
  const channelEl = document.getElementById('videoChannel');
  const linkDirecto = document.getElementById('linkVideoDirecto');

  if (titleEl) titleEl.textContent = videoData.title;
  if (channelEl) channelEl.textContent = `Canal: ${videoData.channel}`;
  if (linkDirecto) {
    linkDirecto.href = `https://www.youtube.com/watch?v=${videoData.videoId}`;
  }

  if (hacerScroll) {
    setTimeout(() => {
      videoSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 200);
  }
}

function cerrarVideo() {
  const videoSection = document.getElementById('videoRecomendado');
  const iframe = document.getElementById('youtubePlayer');
  if (videoSection) videoSection.style.display = 'none';
  if (iframe) iframe.src = '';
  mostrarNotificacion('Video cerrado', 'info');
}

// ========== FAVORITOS E HISTORIAL (LOCALSTORAGE) ==========

function actualizarBotonFavoritoActual() {
  const btnFav = document.getElementById('btnFavorito');
  if (!btnFav) return;
  const pista = canciones[indiceActual];
  const esFav = pista && window.WeeksoundStore.esFavorito(pista.id);
  btnFav.classList.toggle('fav-active', Boolean(esFav));
  btnFav.textContent = esFav ? '❤️ En Favoritos' : '🤍 Favorito';
}

function toggleFavoritoActual() {
  if (canciones.length === 0) return;
  const pista = canciones[indiceActual];
  const { agregado } = window.WeeksoundStore.toggleFavorito({
    ...pista,
    genero: pista.genero || generoActual,
    estado_animo: pista.estado_animo || estadoAnimoActual,
  });

  actualizarBotonFavoritoActual();
  renderizarFavoritos();
  mostrarNotificacion(
    agregado
      ? `❤️ "${pista.titulo}" agregada a favoritos`
      : `Eliminada "${pista.titulo}" de favoritos`,
    agregado ? 'success' : 'info'
  );
}

function renderizarFavoritos() {
  const favoritos = window.WeeksoundStore.obtenerFavoritos();
  const countEl = document.getElementById('countFavoritos');
  const listaEl = document.getElementById('listaFavoritos');
  if (countEl) countEl.textContent = String(favoritos.length);
  if (!listaEl) return;

  listaEl.innerHTML = '';

  if (favoritos.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'Aún no tienes canciones favoritas.';
    listaEl.appendChild(empty);
    return;
  }

  favoritos.forEach((fav) => {
    const li = document.createElement('li');
    li.className = 'compact-item';

    const main = document.createElement('div');
    main.className = 'compact-item-main';

    const title = document.createElement('span');
    title.className = 'compact-item-title';
    title.textContent = fav.titulo;

    const sub = document.createElement('span');
    sub.className = 'compact-item-sub';
    sub.textContent = `${fav.artista} • ${capitalizar(fav.genero || 'pop')}`;

    main.appendChild(title);
    main.appendChild(sub);

    const btnPlay = document.createElement('button');
    btnPlay.type = 'button';
    btnPlay.className = 'btn-mini';
    btnPlay.textContent = '▶';
    btnPlay.title = 'Reproducir';
    btnPlay.addEventListener('click', () => {
      reproducirPistaExterna({
        ...fav,
        esSintetizado: !fav.previewUrl,
      });
    });

    const btnDel = document.createElement('button');
    btnDel.type = 'button';
    btnDel.className = 'btn-mini danger';
    btnDel.textContent = '✕';
    btnDel.title = 'Quitar de favoritos';
    btnDel.addEventListener('click', () => {
      window.WeeksoundStore.toggleFavorito(fav);
      renderizarFavoritos();
      actualizarBotonFavoritoActual();
    });

    li.appendChild(main);
    li.appendChild(btnPlay);
    li.appendChild(btnDel);
    listaEl.appendChild(li);
  });
}

function renderizarHistorial() {
  const historial = window.WeeksoundStore.obtenerHistorial();
  const countEl = document.getElementById('countHistorial');
  const listaEl = document.getElementById('listaHistorial');
  if (countEl) countEl.textContent = String(historial.length);
  if (!listaEl) return;

  listaEl.innerHTML = '';

  if (historial.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'Tu historial de estados de ánimo está vacío.';
    listaEl.appendChild(empty);
    return;
  }

  historial.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'compact-item';

    const main = document.createElement('div');
    main.className = 'compact-item-main';

    const fecha = new Date(item.fecha);
    const fechaTexto = Number.isNaN(fecha.getTime())
      ? ''
      : fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    const title = document.createElement('span');
    title.className = 'compact-item-title';
    title.textContent = `${capitalizar(item.estado_animo)} • ${capitalizar(
      item.generoRecomendado || 'pop'
    )}`;

    const sub = document.createElement('span');
    sub.className = 'compact-item-sub';
    sub.textContent = `${item.nombreUsuario || 'Usuario'} (${item.categoria}) ${
      fechaTexto ? `• ${fechaTexto}` : ''
    }`;

    main.appendChild(title);
    main.appendChild(sub);

    const btnAplicar = document.createElement('button');
    btnAplicar.type = 'button';
    btnAplicar.className = 'btn-mini';
    btnAplicar.textContent = 'Usar';
    btnAplicar.addEventListener('click', () => {
      if (item.generoRecomendado) {
        generoActual = item.generoRecomendado;
      }
      cambiarEstadoAnimo(item.estado_animo);
    });

    li.appendChild(main);
    li.appendChild(btnAplicar);
    listaEl.appendChild(li);
  });
}

function limpiarHistorialUI() {
  window.WeeksoundStore.limpiarHistorial();
  renderizarHistorial();
  mostrarNotificacion('Historial de ánimo limpiado', 'info');
}

function cambiarTabBiblioteca(tab) {
  document.querySelectorAll('.lib-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lib === tab);
  });
  const panelFav = document.getElementById('panelFavoritos');
  const panelHist = document.getElementById('panelHistorial');
  if (panelFav) panelFav.classList.toggle('active', tab === 'favoritos');
  if (panelHist) panelHist.classList.toggle('active', tab === 'historial');
}

// ========== RECONOCEDOR MUSICAL (3 MODOS FRONTEND) ==========

function cambiarTabReconocedor(tab) {
  document.querySelectorAll('.rec-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  const paneles = {
    texto: 'recPanelTexto',
    microfono: 'recPanelMicrofono',
    archivo: 'recPanelArchivo',
  };

  Object.entries(paneles).forEach(([clave, id]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', clave === tab);
  });
}

function inferirGeneroDesdeItunes(primaryGenreName = '') {
  const g = primaryGenreName.toLowerCase();
  if (g.includes('rock') || g.includes('metal') || g.includes('punk')) return 'rock';
  if (g.includes('electr') || g.includes('dance') || g.includes('house'))
    return 'electrónica';
  if (g.includes('reggaeton') || g.includes('urbano') || g.includes('hip-hop') || g.includes('rap'))
    return 'reggaeton';
  if (g.includes('acoustic') || g.includes('folk') || g.includes('singer/songwriter') || g.includes('country'))
    return 'acústica';
  if (g.includes('vallenato') || g.includes('tropical') || g.includes('salsa'))
    return 'vallenato';
  if (g.includes('r&b') || g.includes('soul') || g.includes('balad'))
    return 'baladas';
  return 'pop';
}

function inferirAnimoDesdeCancion(titulo = '', genero = 'pop') {
  const t = titulo.toLowerCase();
  if (/(sad|cry|lonely|triste|olvid|amor|pain|end|party's over|photograph)/.test(t))
    return 'triste';
  if (/(rock you|bangarang|animals|gasolina|locuras|unstoppable|stop me now|tití|bad guy)/.test(t))
    return 'energético';
  if (/(bohemian|hello|thinking|tierra del olvido|fix you|hallelujah)/.test(t))
    return 'pensativo';
  if (/(say it right|chop suey|see you again|perreo|perfect|si tu amor)/.test(t))
    return 'confundido';
  if (genero === 'electrónica' || genero === 'reggaeton') return 'energético';
  if (genero === 'baladas') return 'pensativo';
  return 'feliz';
}

function buscarEjemplo(texto) {
  const input = document.getElementById('inputReconocerTexto');
  if (input) input.value = texto;
  reconocerPorTexto();
}

function buscarEnCatalogoLocal(termino) {
  const q = termino.toLowerCase();
  const coincidencias = [];

  Object.entries(CATALOGO_CURADO).forEach(([genero, porAnimo]) => {
    Object.entries(porAnimo).forEach(([animo, lista]) => {
      lista.forEach((item, idx) => {
        const texto = `${item.titulo} ${item.artista} ${item.album} ${genero} ${animo}`.toLowerCase();
        if (texto.includes(q)) {
          coincidencias.push({
            id: `local-${genero}-${animo}-${idx}`,
            titulo: item.titulo,
            artista: item.artista,
            album: item.album,
            genero,
            estado_animo: animo,
            previewUrl: '',
            artwork: PORTADA_POR_DEFECTO,
            esSintetizado: true,
          });
        }
      });
    });
  });

  return coincidencias.slice(0, 6);
}

async function reconocerPorTexto(consultaForzada = null) {
  const input = document.getElementById('inputReconocerTexto');
  const termino = (consultaForzada !== null ? consultaForzada : input?.value || '').trim();
  const btn = document.getElementById('btnReconocerTexto');
  const contenedor = document.getElementById('resultadosReconocimiento');
  const resumenEl = document.getElementById('resultadoAnalisis');

  if (!termino) {
    mostrarError('Escribe el nombre de una canción, artista o fragmento de letra.');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Buscando...';
  }
  if (contenedor) contenedor.innerHTML = '';

  let resultados = [];
  let origen = 'iTunes Search API';

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
      termino
    )}&media=music&entity=song&limit=6`;
    const res = await fetchConTimeout(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (Array.isArray(data.results)) {
      resultados = data.results.map((t) => {
        const gen = inferirGeneroDesdeItunes(t.primaryGenreName || '');
        const anim = inferirAnimoDesdeCancion(t.trackName || '', gen);
        return normalizarTrackItunes(t, gen, anim);
      });
    }
  } catch (err) {
    console.warn('Fallo iTunes en reconocimiento, usando catálogo local:', err.message);
    resultados = buscarEnCatalogoLocal(termino);
    origen = 'Catálogo local sin conexión';
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Reconocer';
    }
  }

  if (resultados.length === 0) {
    resultados = buscarEnCatalogoLocal(termino);
    origen = 'Catálogo local';
  }

  if (resumenEl) {
    resumenEl.style.display = 'block';
    resumenEl.textContent =
      resultados.length > 0
        ? `✅ Coincidencias encontradas (${resultados.length}) vía ${origen} para "${termino}".`
        : `No se encontraron coincidencias exactas para "${termino}". Intenta con otro título o artista.`;
  }

  renderizarResultadosReconocimiento(resultados);
}

function renderizarResultadosReconocimiento(resultados) {
  const contenedor = document.getElementById('resultadosReconocimiento');
  if (!contenedor) return;
  contenedor.innerHTML = '';

  resultados.forEach((pista) => {
    const card = document.createElement('div');
    card.className = 'rec-result-item';

    const left = document.createElement('div');
    left.className = 'rec-result-left';

    const img = document.createElement('img');
    img.src = pista.artwork || PORTADA_POR_DEFECTO;
    img.alt = pista.titulo;
    img.onerror = () => {
      img.onerror = null;
      img.src = PORTADA_POR_DEFECTO;
    };

    const info = document.createElement('div');
    info.className = 'rec-result-info';

    const title = document.createElement('div');
    title.className = 'rec-result-title';
    title.textContent = pista.titulo;

    const sub = document.createElement('div');
    sub.className = 'rec-result-sub';
    sub.textContent = `${pista.artista} • ${capitalizar(pista.genero)} • Ánimo sugerido: ${capitalizar(
      pista.estado_animo
    )}`;

    info.appendChild(title);
    info.appendChild(sub);
    left.appendChild(img);
    left.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'rec-result-actions';

    const btnPlay = document.createElement('button');
    btnPlay.type = 'button';
    btnPlay.className = 'rec-play-btn';
    btnPlay.textContent = '▶ Reproducir y Sincronizar';
    btnPlay.addEventListener('click', () => {
      reproducirPistaExterna(pista, true);
    });

    const btnFav = document.createElement('button');
    btnFav.type = 'button';
    btnFav.className = 'btn-mini';
    btnFav.textContent = window.WeeksoundStore.esFavorito(pista.id) ? '❤️' : '🤍';
    btnFav.addEventListener('click', () => {
      const { agregado } = window.WeeksoundStore.toggleFavorito(pista);
      btnFav.textContent = agregado ? '❤️' : '🤍';
      renderizarFavoritos();
      actualizarBotonFavoritoActual();
    });

    actions.appendChild(btnPlay);
    actions.appendChild(btnFav);
    card.appendChild(left);
    card.appendChild(actions);
    contenedor.appendChild(card);
  });
}

function reproducirPistaExterna(pista, sincronizarAnimo = false) {
  const existenteIdx = canciones.findIndex((c) => c.id === pista.id);
  if (existenteIdx >= 0) {
    indiceActual = existenteIdx;
  } else {
    canciones.unshift(pista);
    indiceActual = 0;
  }

  if (sincronizarAnimo && pista.estado_animo) {
    estadoAnimoActual = pista.estado_animo;
    if (pista.genero && videosEstaticos[pista.genero]) {
      generoActual = pista.genero;
    }
    window.WeeksoundStore.actualizarEstadoAnimo(estadoAnimoActual, generoActual);
    actualizarUIEncabezadoYControles();
    actualizarRecomendacionUI(true);
    renderizarHistorial();
  }

  renderizarListaCanciones();
  seleccionarPistaActual(true);
}

// ========== MODO 2: RECONOCIMIENTO POR MICRÓFONO ==========

function clasificarAnimoPorAcustica(rmsPromedio, brilloPromedio) {
  if (rmsPromedio > 0.14 && brilloPromedio > 0.45) return 'energético';
  if (rmsPromedio > 0.08 && brilloPromedio > 0.35) return 'feliz';
  if (rmsPromedio < 0.04 && brilloPromedio < 0.28) return 'triste';
  if (brilloPromedio < 0.36) return 'pensativo';
  return 'confundido';
}

function detenerReconocimientoMicrofono() {
  if (micTimer) {
    clearTimeout(micTimer);
    micTimer = null;
  }
  if (micAnimFrame) {
    cancelAnimationFrame(micAnimFrame);
    micAnimFrame = null;
  }
  if (speechRecognitionInstance) {
    try {
      speechRecognitionInstance.stop();
    } catch (_) {}
    speechRecognitionInstance = null;
  }
  if (micStream) {
    micStream.getTracks().forEach((t) => t.stop());
    micStream = null;
  }
  if (micContext) {
    micContext.close().catch(() => {});
    micContext = null;
  }

  const btnStart = document.getElementById('btnIniciarMicrofono');
  const btnStop = document.getElementById('btnDetenerMicrofono');
  if (btnStart) btnStart.style.display = 'inline-block';
  if (btnStop) btnStop.style.display = 'none';
}

async function iniciarReconocimientoMicrofono() {
  const statusEl = document.getElementById('estadoMicrofono');
  const btnStart = document.getElementById('btnIniciarMicrofono');
  const btnStop = document.getElementById('btnDetenerMicrofono');
  const canvas = document.getElementById('canvasMicrofono');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (statusEl) {
      statusEl.textContent =
        'Tu navegador no permite acceso al micrófono en este contexto. Usa el buscador por letra o archivo local.';
    }
    mostrarError('Micrófono no disponible en este navegador.');
    return;
  }

  detenerReconocimientoMicrofono();

  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    const msg =
      'Permiso de micrófono denegado o no hay dispositivo conectado.';
    if (statusEl) statusEl.textContent = msg;
    mostrarError(msg);
    return;
  }

  if (btnStart) btnStart.style.display = 'none';
  if (btnStop) btnStop.style.display = 'inline-block';
  if (statusEl) {
    statusEl.textContent =
      '🎙️ Escuchando durante 5 segundos... Analizando energía y voz.';
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  micContext = new AudioCtx();
  const source = micContext.createMediaStreamSource(micStream);
  const analyser = micContext.createAnalyser();
  analyser.fftSize = 256;
  source.connect(analyser);

  const freqData = new Uint8Array(analyser.frequencyBinCount);
  const timeData = new Uint8Array(analyser.fftSize);
  let muestrasRms = [];
  let muestrasBrillo = [];
  let textoReconocido = '';

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec) {
    try {
      speechRecognitionInstance = new SpeechRec();
      speechRecognitionInstance.lang = 'es-ES';
      speechRecognitionInstance.interimResults = false;
      speechRecognitionInstance.maxAlternatives = 1;
      speechRecognitionInstance.onresult = (event) => {
        if (event.results && event.results[0] && event.results[0][0]) {
          textoReconocido = event.results[0][0].transcript;
        }
      };
      speechRecognitionInstance.start();
    } catch (_) {}
  }

  const ctx2d = canvas ? canvas.getContext('2d') : null;

  function dibujar() {
    if (!micStream) return;
    analyser.getByteFrequencyData(freqData);
    analyser.getByteTimeDomainData(timeData);

    // Calcular RMS
    let sumSq = 0;
    for (let i = 0; i < timeData.length; i++) {
      const norm = (timeData[i] - 128) / 128;
      sumSq += norm * norm;
    }
    const rms = Math.sqrt(sumSq / timeData.length);
    muestrasRms.push(rms);

    // Calcular brillo espectral
    let agudos = 0;
    let total = 0;
    const mitad = Math.floor(freqData.length / 2);
    for (let i = 0; i < freqData.length; i++) {
      total += freqData[i];
      if (i >= mitad) agudos += freqData[i];
    }
    muestrasBrillo.push(total > 0 ? agudos / total : 0.3);

    if (ctx2d && canvas) {
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
      const anchoBarra = (canvas.width / freqData.length) * 2.2;
      let x = 0;
      for (let i = 0; i < freqData.length; i++) {
        const alto = (freqData[i] / 255) * canvas.height;
        ctx2d.fillStyle = '#1ed760';
        ctx2d.fillRect(x, canvas.height - alto, anchoBarra - 1, alto);
        x += anchoBarra;
      }
    }

    micAnimFrame = requestAnimationFrame(dibujar);
  }

  dibujar();

  micTimer = setTimeout(() => {
    detenerReconocimientoMicrofono();

    const rmsAvg =
      muestrasRms.reduce((a, b) => a + b, 0) / Math.max(1, muestrasRms.length);
    const brilloAvg =
      muestrasBrillo.reduce((a, b) => a + b, 0) /
      Math.max(1, muestrasBrillo.length);
    const animoDetectado = clasificarAnimoPorAcustica(rmsAvg, brilloAvg);

    const resumenEl = document.getElementById('resultadoAnalisis');
    if (resumenEl) {
      resumenEl.style.display = 'block';
      resumenEl.textContent = textoReconocido
        ? `🎙️ Frase detectada: "${textoReconocido}" • Ánimo acústico detectado: ${capitalizar(
            animoDetectado
          )}.`
        : `🎙️ Análisis acústico completado (Energía: ${(rmsAvg * 100).toFixed(
            1
          )}%) • Ánimo detectado: ${capitalizar(animoDetectado)}.`;
    }

    if (statusEl) {
      statusEl.textContent = `Análisis finalizado. Ánimo detectado: ${capitalizar(
        animoDetectado
      )}.`;
    }

    cambiarEstadoAnimo(animoDetectado);

    if (textoReconocido) {
      const inputTexto = document.getElementById('inputReconocerTexto');
      if (inputTexto) inputTexto.value = textoReconocido;
      reconocerPorTexto(textoReconocido);
    }
  }, 5000);
}

// ========== MODO 3: RECONOCIMIENTO Y ANÁLISIS DE ARCHIVO LOCAL ==========

function limpiarNombreArchivo(nombreArchivo) {
  return nombreArchivo
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b(official|video|audio|lyrics|hd|4k|mp3|wav)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function analizarArchivoAudio(event) {
  const archivo = event?.target?.files?.[0];
  if (!archivo) return;

  const statusEl = document.getElementById('estadoArchivo');
  const resumenEl = document.getElementById('resultadoAnalisis');
  if (statusEl) {
    statusEl.textContent = `Analizando "${archivo.name}"...`;
  }

  const nombreLimpio = limpiarNombreArchivo(archivo.name);
  const objectUrl = URL.createObjectURL(archivo);
  let animoDetectado = estadoAnimoActual;
  let energiaPct = '50.0';

  try {
    const arrayBuffer = await archivo.arrayBuffer();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const tempCtx = new AudioCtx();
    const audioBuffer = await tempCtx.decodeAudioData(arrayBuffer);
    const canal = audioBuffer.getChannelData(0);

    // Muestrear hasta 100,000 samples uniformemente para calcular RMS y ZCR
    const paso = Math.max(1, Math.floor(canal.length / 100000));
    let sumSq = 0;
    let cruces = 0;
    let prev = canal[0] || 0;
    let conteo = 0;

    for (let i = 0; i < canal.length; i += paso) {
      const val = canal[i];
      sumSq += val * val;
      if ((val >= 0 && prev < 0) || (val < 0 && prev >= 0)) {
        cruces += 1;
      }
      prev = val;
      conteo += 1;
    }

    const rms = Math.sqrt(sumSq / Math.max(1, conteo));
    const zcr = cruces / Math.max(1, conteo);
    energiaPct = Math.min(100, rms * 280).toFixed(1);
    animoDetectado = clasificarAnimoPorAcustica(rms, zcr * 1.4);

    await tempCtx.close().catch(() => {});
  } catch (err) {
    console.warn('No se pudo decodificar acústicamente el archivo:', err.message);
  }

  const pistaLocal = {
    id: `archivo-${Date.now()}`,
    titulo: nombreLimpio || archivo.name,
    artista: 'Archivo Local',
    album: 'Tu Biblioteca',
    genero: generoActual || DIAS_GENERO[new Date().getDay()],
    estado_animo: animoDetectado,
    previewUrl: objectUrl,
    artwork: PORTADA_POR_DEFECTO,
    esSintetizado: false,
  };

  reproducirPistaExterna(pistaLocal, true);

  if (statusEl) {
    statusEl.textContent = `✅ "${archivo.name}" cargado en el reproductor.`;
  }
  if (resumenEl) {
    resumenEl.style.display = 'block';
    resumenEl.textContent = `📁 Archivo analizado: "${pistaLocal.titulo}" • Energía: ${energiaPct}% • Ánimo sugerido: ${capitalizar(
      animoDetectado
    )}.`;
  }

  if (nombreLimpio.length >= 3) {
    reconocerPorTexto(nombreLimpio);
  }
}

// ========== INICIALIZACIÓN ==========

function inicializarReproductor() {
  iniciarReloj();

  const usuario = window.WeeksoundStore.obtenerUsuario(true);
  const encuesta = window.WeeksoundStore.obtenerEncuesta();
  const dia = new Date().getDay();

  generoActual = DIAS_GENERO[dia];
  estadoAnimoActual = encuesta.estado_animo || 'feliz';

  const portadaEl = document.getElementById('portadaCancion');
  if (portadaEl) {
    portadaEl.onerror = () => {
      portadaEl.onerror = null;
      portadaEl.src = PORTADA_POR_DEFECTO;
    };
  }

  audio = document.getElementById('audio');
  if (audio) {
    audio.addEventListener('ended', siguienteCancion);
    audio.addEventListener('play', () => {
      SintetizadorWeeksound.detener();
      actualizarIndicadorReproduccion(true);
    });
    audio.addEventListener('pause', () => {
      if (!SintetizadorWeeksound.estaActivo()) {
        actualizarIndicadorReproduccion(false);
      }
    });
  }

  const inputTexto = document.getElementById('inputReconocerTexto');
  if (inputTexto) {
    inputTexto.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        reconocerPorTexto();
      }
    });
  }

  actualizarUIEncabezadoYControles();
  actualizarRecomendacionUI(false);
  renderizarFavoritos();
  renderizarHistorial();
  cargarCanciones(generoActual, estadoAnimoActual, false);

  if (encuesta.categoria === 'vídeo') {
    mostrarVideoRecomendado(false);
  }

  if (usuario.esInvitado) {
    mostrarNotificacion('Sesión iniciada como Invitado', 'info');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarReproductor);
} else {
  inicializarReproductor();
}
