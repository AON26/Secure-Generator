# Secure-Generator
# 🔐 Generador de Contraseñas Seguras para Mipymes

Herramienta **gratuita, de código abierto y 100 % en el navegador** para generar contraseñas y frases de contraseña seguras, pensada para pequeñas y medianas empresas y sus equipos de trabajo.

> **Privacidad por diseño:** las contraseñas se generan en el dispositivo del usuario. No se envían a ningún servidor, no se guardan y no se registran.

[Probar la herramienta](https://tudominio.com/generador) · [Reportar un problema](../../issues) · [Política de seguridad](SECURITY.md)

---

## 📋 Tabla de contenido

- [Características](#-características)
- [Cómo funciona (seguridad)](#-cómo-funciona-seguridad)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Ejecutar en local](#-ejecutar-en-local)
- [Despliegue gratuito en Netlify](#-despliegue-gratuito-en-netlify)
- [Integrar en tu sitio web](#-integrar-en-tu-sitio-web)
- [Personalización](#-personalización)
- [Pruebas](#-pruebas)
- [Hoja de ruta](#-hoja-de-ruta)
- [Contribuir](#-contribuir)
- [Licencia](#-licencia)

---

## ✨ Características

| Función | Descripción |
|---|---|
| **Contraseña aleatoria** | Longitud de 8 a 64 caracteres con minúsculas, mayúsculas, números y símbolos |
| **Frase de contraseña** | De 4 a 10 palabras al azar, fáciles de recordar y de alta entropía |
| **Caracteres ambiguos** | Opción para evitar `I l 1 O 0 o`, útil al dictarlas o digitarlas |
| **Modo equipos** | Genera hasta 50 contraseñas a la vez |
| **Medidor de entropía** | Muestra los bits de entropía y un nivel: Débil, Aceptable, Fuerte o Muy fuerte |
| **Copiar al portapapeles** | Copia todas las contraseñas, una por línea |
| **Modo oscuro automático** | Se adapta a la preferencia del sistema |
| **Accesible y responsive** | Navegación con teclado, `aria-live` para lectores de pantalla y diseño móvil |
| **Sin dependencias** | HTML, CSS y JavaScript puro. Sin librerías, CDN ni *build* |

---

## 🛡️ Cómo funciona (seguridad)

### Principios

1. **Todo ocurre en el cliente.** No hay backend, base de datos ni peticiones con datos del usuario.
2. **Aleatoriedad criptográfica.** Se usa `crypto.getRandomValues()` (Web Crypto API). Nunca `Math.random()`.
3. **Sin sesgo estadístico.** Se aplica *muestreo por rechazo* para que cada carácter tenga la misma probabilidad. El operador `%` directo introduce sesgo.
4. **Mezcla Fisher-Yates** con la misma fuente criptográfica, para ocultar el patrón de "al menos un carácter de cada tipo".
5. **Salida segura en el DOM.** Se usa `textContent` y nunca `innerHTML`.
6. **Política de seguridad de contenido (CSP) estricta.** Solo recursos del mismo origen.

### Entropía aproximada

La entropía se calcula como `longitud × log₂(tamaño del conjunto)` para contraseñas, y como `palabras × log₂(tamaño de la lista)` para frases.

| Tipo | Configuración | Entropía aprox. |
|---|---|---|
| Contraseña | 12 caracteres, 4 tipos, sin ambiguos | ~76 bits |
| Contraseña | 16 caracteres, 4 tipos, sin ambiguos | ~101 bits |
| Contraseña | 20 caracteres, 4 tipos, sin ambiguos | ~126 bits |
| Frase | 5 palabras (lista de 7.776) | ~65 bits |
| Frase | 6 palabras (lista de 7.776) | ~78 bits |

> Son valores teóricos asumiendo selección uniforme. Con una lista de palabras más pequeña, la entropía de las frases baja y el medidor lo refleja.

### Niveles del medidor

| Entropía | Nivel |
|---|---|
| < 60 bits | Débil |
| 60 – 79 bits | Aceptable |
| 80 – 99 bits | Fuerte |
| ≥ 100 bits | Muy fuerte |

---

## 📁 Estructura del proyecto

```
.
├── generador/
│   ├── index.html            # Estructura de la interfaz
│   ├── style.css             # Estilos (variables, modo oscuro, responsive)
│   ├── app.js                # Lógica de generación y medidor
│   ├── palabras.txt          # Lista de palabras para frases (una por línea)
│   ├── favicon.svg           # Icono de la pestaña
│   ├── favicon-32.png        # Icono de respaldo
│   └── apple-touch-icon.png  # Icono para iPhone (180x180)
├── _headers                  # Cabeceras de seguridad (Netlify)
├── README.md
├── SECURITY.md
└── LICENSE
```

### Cómo se conectan los archivos

- **`index.html` → `app.js`:** JavaScript busca elementos por su `id`. Si cambias un `id`, actualízalo también en `app.js`.
- **`app.js` → `style.css`:** JavaScript no escribe estilos. Cambia atributos (`hidden`, `data-level`) y el CSS decide cómo se ve.
- **`index.html` → `style.css`:** mediante `class` e `id`.

---

## 💻 Ejecutar en local

No requiere instalación de dependencias. Necesitas un servidor local sencillo, porque el modo "Frase" carga `palabras.txt` con `fetch()`, que no funciona al abrir el archivo con `file://`.

```bash
# 1. Clona el repositorio
git clone https://github.com/<tu-usuario>/<tu-repositorio>.git
cd <tu-repositorio>

# 2. Inicia un servidor local (elige una opción)
python3 -m http.server 8000
# o
npx serve .

# 3. Abre en el navegador
# http://localhost:8000/generador/
```

---

## 🚀 Despliegue gratuito en Netlify

1. Sube el repositorio a GitHub.
2. En [Netlify](https://www.netlify.com): **Add new site → Import an existing project** y elige el repositorio.
3. Deja el *build command* vacío y el *publish directory* en `.` (raíz).
4. Comprueba que `_headers` esté en la raíz.

Contenido recomendado de `_headers`:

```
/generador/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Valida las cabeceras en [securityheaders.com](https://securityheaders.com).

> También funciona en GitHub Pages o Cloudflare Pages. En GitHub Pages no se pueden definir cabeceras HTTP personalizadas, así que el CSP no se aplicaría.

---

## 🔌 Integrar en tu sitio web

### Opción A: enlace directo (recomendada)

```html
<a href="/generador/">Generador de contraseñas</a>
```

### Opción B: iframe

```html
<iframe src="/generador/" title="Generador de contraseñas"
        width="100%" height="680" loading="lazy"
        allow="clipboard-write" style="border:0"></iframe>
```

- El atributo `allow="clipboard-write"` es necesario para el botón **Copiar todas**.
- El generador y tu página deben compartir el mismo origen. Si están en dominios distintos, ajusta `frame-ancestors` en el CSP.

---

## 🎨 Personalización

| Qué quieres cambiar | Dónde |
|---|---|
| Colores de marca | Variables en la sección 1 de `style.css` (`--color-accent`, etc.) |
| Modo oscuro | Sección 2 de `style.css` |
| Longitudes mínimas y máximas | Atributos `min` y `max` de los `<input type="range">` en `index.html` |
| Símbolos permitidos | Objeto `BASE.symbols` en `app.js` |
| Caracteres ambiguos | Constante `AMBIGUOUS` en `app.js` |
| Umbrales del medidor | Funciones `label()` y `level()` en `app.js` |
| Lista de palabras | `palabras.txt` (mínimo recomendado: 7.776 palabras) |
| Textos y consejos | `index.html` |

### Lista de palabras

`palabras.txt` debe tener **una palabra por línea** y se recomienda una lista de tipo Diceware de **7.776 palabras**. `app.js` exige un mínimo de 1.000 palabras para activar el modo frase. Si usas una lista de terceros, revisa su licencia antes de publicarla en el repositorio.

---

## ✅ Pruebas

Lista de verificación manual antes de cada versión:

- [ ] La longitud generada coincide con la elegida.
- [ ] Hay al menos un carácter de cada tipo seleccionado.
- [ ] Con "Evitar ambiguos" activo no aparece ningún `I l 1 O 0 o`.
- [ ] El lote de 50 no produce duplicados.
- [ ] El modo Frase funciona y respeta separador, capitalización y número.
- [ ] El botón **Copiar todas** funciona (también dentro de un iframe).
- [ ] En DevTools → Network no sale ninguna petición al generar contraseñas.
- [ ] No existe `Math.random` en el código: `grep -rn "Math.random" generador/`
- [ ] No existe `innerHTML` en el código: `grep -rn "innerHTML" generador/`
- [ ] El CSP no muestra errores en la consola.
- [ ] Se ve bien en modo claro, oscuro y en pantallas de 360 px.
- [ ] Se puede usar completo solo con teclado (Tab).

Prueba de distribución en la consola del navegador (las frecuencias deben ser aproximadamente uniformes):

```js
const counts = {};
for (let i = 0; i < 100000; i++) {
  const c = "abcdefghij"[randInt(10)];
  counts[c] = (counts[c] || 0) + 1;
}
console.table(counts);
```

---

## 🗺️ Hoja de ruta

- [ ] Política corporativa personalizable (longitud mínima y reglas de la empresa)
- [ ] Exportación a CSV para el alta de nuevos empleados, con advertencia de seguridad
- [ ] Verificación de contraseñas filtradas con *k-anonymity* (Have I Been Pwned), enviando solo los primeros 5 caracteres del hash SHA-1
- [ ] Versión en inglés
- [ ] Página de política de privacidad
- [ ] Pruebas automatizadas
- [ ] Integración con el escáner de exposición externa para mipymes

---

## 🤝 Contribuir

Las contribuciones son bienvenidas.

1. Haz un *fork* del repositorio.
2. Crea una rama: `git checkout -b feature/mi-mejora`
3. Haz tus cambios y confírmalos: `git commit -m "feat: descripción breve"`
4. Sube la rama: `git push origin feature/mi-mejora`
5. Abre un *Pull Request*.

### Reglas del proyecto

- **Aleatoriedad:** solo `crypto.getRandomValues()`. Está prohibido `Math.random()`.
- **Salida en pantalla:** solo `textContent`. Está prohibido `innerHTML`.
- **Datos del usuario:** nunca guardar, enviar ni registrar (`console.log`) una contraseña.
- **Dependencias:** sin librerías externas ni CDN, para mantener el CSP estricto.
- **Estilos y scripts:** nada de `<style>`, `style="..."` ni `onclick="..."` en el HTML.
- **Accesibilidad:** mantén `<label>`, foco visible y soporte de teclado.

---

## 🔒 Seguridad

Si encuentras una vulnerabilidad, **no abras un *issue* público**. Escribe a **[seguridad@tudominio.com]** con una descripción y los pasos para reproducirla. Consulta [SECURITY.md](SECURITY.md).

---

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE) para más información.

---

## 🏢 Acerca de

Proyecto de **[Nombre de tu startup]**: ciberseguridad accesible para mipymes.

- 🌐 [tudominio.com](https://tudominio.com)
- ✉️ [contacto@tudominio.com]
