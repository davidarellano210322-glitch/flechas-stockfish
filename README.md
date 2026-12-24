<div align="center">

# ♟️ Flechas Stockfish

**Extensión de Chrome (Manifest V3) con Stockfish 18 WASM integrado para análisis en tiempo real, detección de jugadas brillantes (`!!`), barra de evaluación en vivo y Automove avanzado.**

[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Stockfish 18](https://img.shields.io/badge/Engine-Stockfish%2018%20WASM-1baca6?style=for-the-badge)](https://stockfishchess.org/)
[![Tests](https://img.shields.io/badge/Tests-9%2F9%20Passing-2ea44f?style=for-the-badge&logo=node.js&logoColor=white)](#pruebas)
[![License](https://img.shields.io/badge/License-GPL--3.0%20%2F%20BSD--2--Clause-yellow?style=for-the-badge)](#licencia-y-componentes)

</div>

---

## ✨ Características destacadas

| Categoría | Funcionalidad |
| :--- | :--- |
| **🧠 Motor Local** | **Stockfish 18 WASM** ejecutándose 100% en local mediante *Offscreen Document* (sin servidores externos ni latencia de red). |
| **🎯 Flechas MultiPV** | Dibuja hasta **5 variantes simultáneas** con animación suave (`fade-in`), grosores proporcionales y **4 temas visuales** (*Clásico Dorado*, *Neón Cyber*, *Esmeralda* y *Fuego*). |
| **💎 Brillantes (`!!`)** | Detecta sacrificios tácticos reales, los marca con **`!!`** en la flecha, lanza un destello al jugarlos e incluye el modo **Cazador de Brillantes**. |
| **📊 Evaluación en Vivo** | Barra lateral sin parpadeos + **gráfica de ventaja en tiempo real** e indicador numérico en el panel. |
| **🧩 Estándar & 960** | Compatible con **Ajedrez Estándar** y **Ajedrez 960 (Fischer Random)** (`UCI_Chess960`), con aviso automático en variantes no soportadas. |
| **📚 Libro & Línea Propia** | Aperturas integradas (*Italiana, Española, Siciliana, Francesa, Caro-Kann, Gambito de Dama, Londres, India de Rey*) o secuencia personalizada en SAN. |
| **🤖 Automove Inteligente** | Retraso configurable (`0 ms` a `2 s` o modo **Humano**), respuesta rápida en apuros de tiempo (`< 15 s`), coronación automática y curva de ratón natural. |
| **🛡️ Radar & Modo Futuro** | **Radar de piezas colgadas** (puntos rojos sobre piezas sin defensa) y **Modo Futuro** (líneas punteadas con las próximas 3 jugadas). |
| **📌 Side Panel Fijo** | Panel lateral persistente con tarjetas plegables (*Motor*, *Automove*, *Modos visuales*), switches modernos y **Modo Compacto**. |

---

## ⌨️ Atajos de teclado

| Atajo | Acción |
| :--- | :--- |
| `Alt + S` | Activar / Desactivar flechas y barra de evaluación |
| `Alt + A` | Activar / Desactivar Automove |
| `Alt + V` | Mostrar / Ocultar **Modo Futuro** (variante anticipada) |

---

## 🚀 Instalación rápida

1. Clona el repositorio:
   ```bash
   git clone https://github.com/davidarellano210322-glitch/flechas-stockfish.git
   ```
2. Abre `chrome://extensions` en Chrome, Edge o Brave.
3. Activa el **Modo de desarrollador** (esquina superior derecha).
4. Haz clic en **Cargar descomprimida** y selecciona la carpeta `flechas-stockfish`.
5. Haz clic en el icono de la extensión para abrir el **Panel Lateral** fijo.

---

## 🌐 Tableros compatibles

- **Chess.com**: Partidas online, análisis (`/analysis`, incluso con `?gameId=...`), bots (`/play/computer`) y puzzles.
- **Lichess**: Análisis (`/analysis`, `/analysis/standard`, `/analysis/chess960`) y tableros online.
- **Práctica local**: Incluye servidor local en `practica/Abrir servidor local.bat` para `practica.html` y `sala.html` (P2P).

---

## 🧪 Pruebas

El proyecto utiliza el runner nativo de **Node.js** para validar detección de rutas, sincronización de tablero, mapeo de Elo y verificación de jugadas brillantes:

```bash
node --test
```

---

## 📄 Licencia y componentes

- **[chess.js 1.4.0](vendor/chess.LICENSE)** — `BSD-2-Clause`
- **[Stockfish 18 WASM](vendor/stockfish.LICENSE)** — `GPL-3.0`
