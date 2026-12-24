<div align="center">

# ♟️ Flechas Stockfish

**Asistente avanzado de ajedrez para Chrome (Manifest V3) impulsado por Stockfish 18 WASM.**  
Análisis en tiempo real, detección de jugadas brillantes (`!!`), barra de evaluación y gráfica en vivo, radar táctico, Ajedrez 960 y Automove configurable directamente sobre el tablero.

[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Stockfish 18](https://img.shields.io/badge/Engine-Stockfish%2018%20WASM-1baca6?style=for-the-badge)](https://stockfishchess.org/)
[![Node.js Tests](https://img.shields.io/badge/Tests-9%2F9%20Passing-2ea44f?style=for-the-badge&logo=node.js&logoColor=white)](#pruebas-automatizadas)
[![License](https://img.shields.io/badge/License-GPL--3.0%20%2F%20BSD--2--Clause-yellow?style=for-the-badge)](#licencia-y-componentes)

[Características](#-características-principales) · [Instalación](#-instalación-rápida) · [Guía de Modos](#-guía-detallada-de-modos) · [Atajos](#-atajos-de-teclado) · [Arquitectura](#-arquitectura-del-proyecto) · [FAQ](#-preguntas-frecuentes) · [Pruebas](#-pruebas-automatizadas)

</div>

---

## ✨ Características principales

| Categoría | Funcionalidad |
| :--- | :--- |
| **🧠 Motor Local (WASM)** | Ejecuta **Stockfish 18 WASM** 100% en tu navegador mediante *Offscreen Document*, sin enviar posiciones a servidores externos. |
| **🎯 Flechas MultiPV (1–5)** | Dibuja hasta **5 variantes simultáneas** con animación suave (`fade-in` 120 ms), grosores proporcionales y **4 temas visuales** (*Clásico Dorado*, *Neón Cyber*, *Esmeralda*, *Fuego*). |
| **💎 Brillantes (`!!`)** | Detecta sacrificios tácticos reales, los marca con **`!!`** en la punta de la flecha, lanza un destello turquesa al jugarlos e incluye el modo **Cazador de Brillantes**. |
| **📊 Evaluación en Vivo** | Barra lateral vertical sin parpadeos + **gráfica de ventaja en tiempo real** e indicador numérico (`+1.8`, `-0.9`, `M2`) en el panel. |
| **🧩 Estándar & Ajedrez 960** | Soporte automático para **Ajedrez Estándar** y **Chess960 / Fischer Random** (`UCI_Chess960`), con aviso claro en variantes no soportadas. |
| **📚 Libro & Línea Propia** | Aperturas integradas (*Italiana, Española, Siciliana, Francesa, Caro-Kann, Gambito de Dama, Sistema Londres, India de Rey*) o secuencia personalizada en SAN. |
| **🤖 Automove Inteligente** | Retraso configurable (`0 ms` a `2 s` o modo **Humano**), respuesta rápida en apuros de tiempo (`< 15 s`), coronación automática y curva de ratón natural. |
| **🛡️ Radar & Modo Futuro** | **Radar de piezas colgadas** (puntos rojos sobre piezas sin defensa) y **Modo Futuro** (líneas punteadas con las próximas 3 jugadas anticipadas). |
| **📌 Side Panel Fijo** | Panel lateral persistente con tarjetas plegables (*Motor*, *Automove*, *Modos visuales*), switches modernos y **Modo Compacto**. |

---

## 📖 Guía detallada de modos

### 1. Calibración de Nivel (Elo) y Estilo
- **Niveles disponibles**: `600`, `800`, `1000`, `1200`, `1500`, `1800`, `2200`, `2600` y `Máximo`.
  - Para **600–1200 Elo**: combina `Skill Level` reducido con límite de profundidad (`depth 2–6`) para simular errores humanos naturales.
  - Para **1500–2600 Elo**: utiliza `UCI_LimitStrength` y `UCI_Elo` nativos de Stockfish 18.
  - **Máximo**: libera toda la fuerza del motor (`Skill Level 20`).
- **Estilo de juego (`Contempt`)**:
  - **Equilibrado** (`0`): juego objetivo estándar.
  - **Sólido** (`-20`): prioriza seguridad y estructuras firmes.
  - **Agresivo** (`+40`): busca ataques al rey, iniciativa y complicaciones tácticas.

### 2. Detector y Cazador de Brillantes (`!!`)
- Evalúa si la jugada sugerida entrega material en una casilla atacada manteniendo una valoración favorable.
- Con **Cazador de Brillantes** activado, si aparece un sacrificio brillante entre las 3 primeras variantes, la extensión lo promueve automáticamente como jugada principal.

### 3. Radar de Piezas Colgadas y Modo Futuro
- **Radar**: marca con un punto rojo (`12 px`) en la esquina de la casilla cualquier pieza (propia o del rival) que esté atacada y sin defensa.
- **Modo Futuro (anticipar)**: traza líneas punteadas con las próximas **3 jugadas** de la variante principal para visualizar la continuación completa.

### 4. Aperturas y Línea Propia
- Selecciona una apertura del menú **Apertura** o escribe tu propia secuencia en **Línea propia** (ejemplo: `e4 e5 Nf3 Nc6 Bc4 b5`). Mientras la partida siga esa línea, la extensión responderá al instante (`0 ms` de cálculo).

---

## ⌨️ Atajos de teclado

| Atajo | Acción |
| :--- | :--- |
| `Alt + S` | Activar / Desactivar flechas y barra de evaluación |
| `Alt + A` | Activar / Desactivar Automove |
| `Alt + V` | Mostrar / Ocultar **Modo Futuro** (variante anticipada) |

---

## 🚀 Instalación rápida

1. Clona este repositorio:
   ```bash
   git clone https://github.com/davidarellano210322-glitch/flechas-stockfish.git
   ```
2. Abre `chrome://extensions` en Google Chrome, Microsoft Edge o Brave.
3. Activa el **Modo de desarrollador** (esquina superior derecha).
4. Haz clic en **Cargar descomprimida** y selecciona la carpeta `flechas-stockfish`.
5. Haz clic en el icono de **Flechas Stockfish** en la barra de extensiones para abrir el **Panel Lateral** fijo.

---

## 🌐 Tableros compatibles

- **Chess.com**: Partidas online, análisis (`/analysis`, incluso con `?gameId=...`), bots oficiales (`/play/computer`) y puzzles.
- **Lichess**: Análisis libre (`/analysis`, `/analysis/standard`, `/analysis/chess960`) y tableros online.
- **Práctica local**: Servidor incluido en `practica/Abrir servidor local.bat` (requiere Python) para `practica.html` y `sala.html` (P2P entre dos personas).

---

## 🗂️ Arquitectura del proyecto

```mermaid
flowchart LR
    A[Panel Lateral<br/>popup.mjs] -->|Mensajes| B[Content Script<br/>content.js]
    B -->|Lee tablero| C[Adaptadores<br/>adapters.mjs + board.mjs]
    B -->|Solicita cálculo| D[Service Worker<br/>background.js]
    D -->|Offscreen| E[Stockfish 18 WASM<br/>engine.js]
    E -->|Mejores jugadas + Eval + PV| B
    B -->|Dibuja en Shadow DOM cerrado| F[Flechas, Barra, Radar y Brillantes]
```

```text
├── manifest.json             # Configuración Manifest V3, permisos y Side Panel
├── background.js             # Service Worker: gestión de Offscreen Document y mensajes
├── engine.html / .js         # Worker de Stockfish 18 WASM (MultiPV, Elo, Contempt, 960)
├── content.js                # Inyección en Shadow DOM cerrado, flechas, radar, automove
├── adapters.mjs              # Lectura de tableros Chess.com, Lichess y práctica local
├── board.mjs                 # Sincronización de FEN, SAN y coordenadas del tablero
├── scope.js                  # Detección de rutas y subdominios compatibles
├── popup.html / .css / .mjs  # Interfaz del Panel Lateral, gráfica en vivo y estado
├── practica/                 # Tablero local y sala privada P2P
└── vendor/                   # chess.js 1.4.0 y Stockfish 18 WASM
```

---

## 🔒 Privacidad y aislamiento

- **100% local**: Todo el análisis se realiza en tu propio equipo mediante WebAssembly.
- **Shadow DOM cerrado**: Los elementos visuales (`SVG`, barra de evaluación, radar y badges) se montan dentro de un `ShadowRoot` en modo `closed` para mantener el DOM de la página limpio.

---

## ❓ Preguntas frecuentes

<details>
<summary><strong>¿Por qué algunas variantes como Crazyhouse o Ajedrez a 4 muestran "Variante no compatible"?</strong></summary>
<p>Tanto <code>chess.js</code> como <strong>Stockfish 18</strong> están diseñados exclusivamente para <strong>Ajedrez Estándar</strong> y <strong>Ajedrez 960</strong>. Otras variantes tienen reglas distintas que requieren motores especializados.</p>
</details>

<details>
<summary><strong>¿Qué hago si actualizo la extensión y no aparecen las flechas?</strong></summary>
<p>Ve a <code>chrome://extensions</code>, pulsa <strong>Recargar</strong> en Flechas Stockfish y luego recarga la pestaña del tablero.</p>
</details>

---

## 🧪 Pruebas automatizadas

El proyecto utiliza el runner nativo de **Node.js** (`node --test`) para validar detección de rutas, sincronización de tablero, mapeo de Elo y verificación de jugadas brillantes con Stockfish WASM:

```bash
node --test
```

---

## 📄 Licencia y componentes

- **[chess.js 1.4.0](vendor/chess.LICENSE)** — `BSD-2-Clause`
- **[Stockfish 18 WASM](vendor/stockfish.LICENSE)** — `GPL-3.0`
