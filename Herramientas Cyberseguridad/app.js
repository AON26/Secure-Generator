/* ==========================================================================
   GENERADOR DE CONTRASEÑAS - app.js
   --------------------------------------------------------------------------
   Este archivo define el COMPORTAMIENTO. Se conecta con:
     index.html -> busca elementos por su id (getElementById)
     style.css  -> solo mediante atributos/clases (hidden, data-level)

   REGLAS DE SEGURIDAD (no las rompas):
   1. Aleatoriedad SOLO con crypto.getRandomValues(). Prohibido Math.random().
   2. Mostrar texto SOLO con textContent. Prohibido innerHTML.
   3. Nunca guardar, enviar ni registrar (console.log) una contraseña.
   4. Sin librerías externas ni CDN (el CSP los bloquearía).
   ========================================================================== */

"use strict";   // modo estricto: convierte errores silenciosos en errores visibles


/* ----- 1. CONSTANTES ----- */

// Caracteres que se confunden al leerlos: I (i mayúscula), l (ele minúscula),
// 1 (uno), O (o mayúscula), 0 (cero) y o (o minúscula).
const AMBIGUOUS = "Il1O0o";

// Conjuntos de caracteres. Las LLAVES (lower, upper, digits, symbols) deben
// coincidir con los id de las casillas en index.html.
const BASE = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?"
};

// Atajo: $("len") equivale a document.getElementById("len").
const $ = (id) => document.getElementById(id);

// Lista de palabras para el modo "Frase". Empieza en null y se carga
// solo cuando se necesita (carga perezosa).
let WORDS = null;


/* ----- 2. ALEATORIEDAD CRIPTOGRÁFICA ----- */

// Devuelve un entero aleatorio entre 0 y max-1 SIN sesgo.
// Por qué no usar "valor % max" directamente: si 2^32 no es múltiplo de max,
// los primeros números saldrían un poco más seguido. La solución
// ("muestreo por rechazo") es descartar los valores del tramo sobrante.
function randInt(max) {
  const range = 0x100000000;               // 2^32 valores posibles
  const limit = range - (range % max);     // mayor múltiplo de max que cabe
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);           // número aleatorio seguro del navegador
  } while (buf[0] >= limit);               // si cae en el tramo sobrante, se repite
  return buf[0] % max;
}

// Mezcla un arreglo con el algoritmo Fisher-Yates, usando randInt (seguro).
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];   // intercambia posiciones
  }
  return arr;
}


/* ----- 3. GENERADORES ----- */

// Arma la lista de conjuntos según las casillas marcadas en index.html.
function buildSets() {
  const sets = [];
  for (const k of ["lower", "upper", "digits", "symbols"]) {
    if ($(k).checked) {
      let chars = BASE[k];
      if ($("noAmbig").checked) {
        // Quita los caracteres ambiguos de este conjunto.
        chars = [...chars].filter(c => !AMBIGUOUS.includes(c)).join("");
      }
      sets.push(chars);
    }
  }
  return sets;
}

// Genera UNA contraseña aleatoria. Devuelve { value, bits }.
function genPassword(len, sets) {
  const pool = sets.join("");                          // todos los caracteres posibles
  const out = sets.map(s => s[randInt(s.length)]);     // garantiza 1 de cada tipo
  while (out.length < len) out.push(pool[randInt(pool.length)]);  // rellena el resto
  return {
    value: shuffle(out).join(""),                      // mezcla para ocultar el patrón
    bits: len * Math.log2(pool.length)                 // entropía aproximada
  };
}

// Genera UNA frase de contraseña. Devuelve { value, bits }.
function genPhrase(n, sep, cap, addNum) {
  const picked = [];
  for (let i = 0; i < n; i++) {
    let w = WORDS[randInt(WORDS.length)];
    if (cap) w = w[0].toUpperCase() + w.slice(1);      // "casa" -> "Casa"
    picked.push(w);
  }
  let value = picked.join(sep);
  let bits = n * Math.log2(WORDS.length);              // bits = palabras * log2(tamaño de lista)
  if (addNum) {
    value += sep + randInt(100);                       // número de 0 a 99
    bits += Math.log2(100);
  }
  return { value, bits };
}


/* ----- 4. MEDIDOR DE FORTALEZA ----- */

// Texto visible para el usuario.
function label(bits) {
  if (bits < 60) return "Débil";
  if (bits < 80) return "Aceptable";
  if (bits < 100) return "Fuerte";
  return "Muy fuerte";
}

// Nivel interno. Estos valores deben coincidir con los selectores
// .strength[data-level="..."] de style.css (sección 9).
function level(bits) {
  if (bits < 60) return "weak";
  if (bits < 80) return "ok";
  if (bits < 100) return "strong";
  return "very-strong";
}


/* ----- 5. INTERFAZ ----- */

// Carga palabras.txt una sola vez. Devuelve true si la lista es utilizable.
async function loadWords() {
  if (WORDS) return true;                              // ya cargada
  try {
    const txt = await (await fetch("palabras.txt")).text();
    WORDS = txt.split(/\r?\n/).map(w => w.trim()).filter(Boolean);
    return WORDS.length >= 1000;                       // mínimo de seguridad
  } catch {
    return false;                                      // sin red o archivo faltante
  }
}

// Función principal: se ejecuta al pulsar "Generar" y al cargar la página.
async function generate() {
  // Lee el modo marcado. Ver <input type="radio" name="mode"> en index.html.
  const mode = document.querySelector("input[name=mode]:checked").value;
  const count = +$("count").value;                     // el "+" convierte texto a número
  const list = $("results");

  // Limpia el estado anterior. Con textContent="" el CSS oculta el medidor
  // (.strength:empty) y la lista (#results:empty).
  list.textContent = "";
  $("status").textContent = "";
  $("strength").textContent = "";
  let minBits = Infinity;                              // guardamos la peor entropía del lote

  if (mode === "chars") {
    const sets = buildSets();
    if (!sets.length) {
      $("status").textContent = "Selecciona al menos un tipo de carácter.";
      return;
    }
    // La longitud nunca puede ser menor que el número de tipos elegidos.
    const len = Math.max(+$("len").value, sets.length);
    for (let i = 0; i < count; i++) {
      const r = genPassword(len, sets);
      minBits = Math.min(minBits, r.bits);
      const li = document.createElement("li");
      li.textContent = r.value;                        // textContent: seguro contra inyección
      list.appendChild(li);
    }
  } else {
    if (!(await loadWords())) {
      $("status").textContent = "No se pudo cargar la lista de palabras.";
      return;
    }
    for (let i = 0; i < count; i++) {
      const r = genPhrase(+$("words").value, $("sep").value, $("cap").checked, $("addNum").checked);
      minBits = Math.min(minBits, r.bits);
      const li = document.createElement("li");
      li.textContent = r.value;
      list.appendChild(li);
    }
  }

  // Muestra la entropía y activa el color del medidor.
  $("strength").textContent = `Entropía: ${Math.round(minBits)} bits (${label(minBits)})`;
  $("strength").dataset.level = level(minBits);        // [CSS] .strength[data-level="..."]
}

// Copia todas las contraseñas al portapapeles, una por línea.
async function copyAll() {
  const text = [...$("results").children].map(li => li.textContent).join("\n");
  if (!text) return;                                   // nada que copiar
  try {
    await navigator.clipboard.writeText(text);
    $("status").textContent = "Copiado. Pégalas en tu gestor de contraseñas.";
  } catch {
    // Puede fallar si el navegador bloquea el portapapeles (por ejemplo en un
    // iframe sin allow="clipboard-write").
    $("status").textContent = "No se pudo copiar. Selecciónalas manualmente.";
  }
}


/* ----- 6. EVENTOS (conexión HTML <-> JS) ----- */

// Cada deslizador actualiza el número mostrado en su <output>.
const bind = (id, out) =>
  $(id).addEventListener("input", () => { $(out).textContent = $(id).value; });
bind("len", "lenOut");
bind("words", "wordsOut");
bind("count", "cntOut");

// Al cambiar de modo se alternan las secciones.
// Usamos el atributo "hidden"; la regla [hidden] del CSS lo hace efectivo.
document.querySelectorAll("input[name=mode]").forEach(r =>
  r.addEventListener("change", () => {
    const phrase = document.querySelector("input[name=mode]:checked").value === "phrase";
    $("opt-chars").hidden = phrase;
    $("opt-phrase").hidden = !phrase;
  })
);

$("gen").addEventListener("click", generate);
$("copyAll").addEventListener("click", copyAll);

// Genera una contraseña al abrir la página para que no se vea vacía.
generate();