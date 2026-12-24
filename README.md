# ♟️ Flechas Stockfish

> **Extensión de Chrome (Manifest V3)** impulsada por **Stockfish 18 WASM** que dibuja en tiempo real hasta 5 flechas de análisis, barra de valoración, detección de jugadas brillantes (`!!`), radar táctico y modo Automove sobre tableros de **Chess.com**, **Lichess** y práctica local.

---

## ✨ Características principales

- **⚡ Stockfish 18 WASM local**: Todo el análisis se ejecuta en tu navegador (Offscreen Worker), sin servidores externos.
- **🎯 Hasta 5 flechas en tiempo real**: La mejor jugada destacada y variantes secundarias con animación suave (`fade-in`).
- **📊 Barra de valoración y gráfica en vivo**: Barra lateral sin parpadeos + mini-gráfica de ventaja jugada a jugada en el panel.
- **💎 Detector y Cazador de Brillantes (`!!`)**: Marca sacrificios tácticos reales con `!!` y permite priorizarlos automáticamente.
- **🧩 Soporte para Ajedrez Estándar y Ajedrez 960**: Detección automática de Chess960 (`UCI_Chess960`) y aviso claro en variantes no compatibles.
- **📚 Libro de aperturas y línea propia**: Elige entre aperturas clásicas (Italiana, Española, Siciliana, Francesa, Caro-Kann, Gambito de Dama, Londres, India de Rey) o escribe tu propia secuencia.
- **🤖 Automove configurable**:
  - Retraso fijo (`0 ms` a `2 s`) o modo **Humano** con variación natural y modo rápido en apuros de tiempo (`< 15 s`).
  - Soporte automático de coronación.
- **🛡️ Modos visuales y tácticos**:
  - **Radar de piezas colgadas**: Marca piezas atacadas sin defensa.
  - **Modo Futuro (anticipar)**: Muestra con líneas punteadas las próximas 3 jugadas de la variante principal.
  - **Mostrar amenaza**: Indica la mejor jugada del rival durante su turno.
  - **4 temas de color**: Clásico Dorado, Neón Cyber, Esmeralda y Fuego.
  - **Panel lateral fijo (`Side Panel`)** con tarjetas plegables, switches modernos y **Modo Compacto**.

---

## ⌨️ Atajos de teclado

| Atajo | Acción |
| :--- | :--- |
| `Alt + S` | Activar / Desactivar flechas |
| `Alt + A` | Activar / Desactivar Automove |
| `Alt + V` | Mostrar / Ocultar Modo Futuro (variante anticipada) |

---

## 🚀 Instalación en Chrome / Edge / Brave

1. Descarga o clona este repositorio:
   ```bash
   git clone https://github.com/TU_USUARIO/flechas-stockfish.git
   ```
2. Abre `chrome://extensions` en tu navegador.
3. Activa el **Modo de desarrollador** (arriba a la derecha).
4. Haz clic en **Cargar descomprimida** y selecciona la carpeta del proyecto.
5. Haz clic en el icono de **Flechas Stockfish** para abrir el panel lateral fijo.

---

## 🧪 Pruebas

El proyecto incluye pruebas unitarias con el runner nativo de Node.js:

```bash
node --test
```

---

## 📄 Licencia y componentes

- **chess.js 1.4.0** (BSD-2-Clause)
- **Stockfish 18 WASM** (GPL-3.0)
- Consulta la carpeta `vendor/` para ver las licencias completas.
