# Flechas Stockfish · versión 1.4.0
Chrome dibuja hasta cinco sugerencias propias de Stockfish 18 directamente encima del tablero. La mejor es dorada y la más grande. No se envían las posiciones a un servidor ni se mueven las piezas automáticamente.

## Instalación
En `chrome://extensions`, activa **Modo de desarrollador** y elige **Cargar descomprimida** (si ya está instalada, **Recargar**). Selecciona esta carpeta completa. En el tablero, pulsa el icono y **Activar**. El selector permite de una a cinco flechas.

## Tableros admitidos
- Chess.com: `https://www.chess.com/play/computer` (bots oficiales, tus turnos), `https://www.chess.com/analysis` (incluso con `?gameId=...`) y tableros online en `chess.com` (`/game/...`, `/play/...`, `/puzzles`).
- Lichess: `https://lichess.org/analysis`, `https://lichess.org/analysis/standard` y tableros online de `lichess.org` (sin depender del panel de evaluación original).
- Práctica local: en la carpeta `practica`, ejecuta `Abrir servidor local.bat` (requiere Python). Mientras esté abierta esa consola, abre http://127.0.0.1:8721/practica.html. Puedes jugar los dos bandos, deshacer y girar el tablero. Cierra la consola al terminar.

Fuera de la sala privada incluida, la extensión no habilita la ayuda en partidas entre personas, salas competitivas ni sitios online no verificados. El motor es para ajedrez estándar, no para Crazyhouse u otras modalidades con reglas distintas. Los tableros que solo muestran píxeles (por ejemplo algunos canvas o aplicaciones externas) requieren un adaptador; no se adivina la posición ni se pide permiso para leer toda la pantalla.

## Adaptador para un tablero local propio
Sirve tu tablero por HTTP en localhost/127.0.0.1 e indica en el elemento cuadrado del tablero: `data-sf-board="standard" data-sf-assistance="allowed" data-sf-orientation="white" data-sf-fen="FEN completo"`. Tu aplicación de práctica debe actualizar el FEN y la orientación después de cada movimiento o giro. No uses esta función para retransmitir tableros de partidas online activas. La autorización va separada del lector; integrar otro sitio exige verificar sus reglas y añadir un adaptador específico.

## Componentes
chess.js 1.4.0 (BSD-2-Clause) y Stockfish 18 WASM (GPL-3.0); licencias en `vendor`. Fuente de Stockfish JS: https://github.com/nmrugg/stockfish.js/tree/v18.0.0 ; distribución: https://www.npmjs.com/package/stockfish/v/18.0.0 .

## Sala privada entre dos personas con ayuda consentida
1. Ambos arrancan su copia del **Abrir servidor local.bat** y abren http://127.0.0.1:8721/sala.html en sus navegadores. Para probarlo en un solo PC, basta con un servidor y dos ventanas o pestañas.
2. Blancas pulsa **Crear invitación**, comparte el código manualmente con su rival. Negras lo pega, pulsa **Generar respuesta** y devuelve su código. Blancas pega la respuesta y pulsa **Conectar con la respuesta**.
3. La casilla **Acepto usar Stockfish en esta partida** debe estar marcada por ambos. Después pulsa **Activar** en la extensión. Si cualquiera desmarca la casilla o sale, se retiran las flechas. Solo se muestran en el turno propio.
4. Por defecto el enlace P2P no usa servidores externos. En redes distintas puedes marcar **Intentar conexión por internet** antes de comenzar el intercambio; se usará el STUN público de Google, que recibe la IP de conexión. La conexión puede fallar en redes restrictivas: no se incluye servidor de relevo TURN. Comparte los códigos solo con el rival. No hay cuentas, ranking ni un sitio público.

## Distintivo !! (1.3.1)
Se comprueba la primera sugerencia con Stockfish a mayor profundidad y en paralelo a las flechas. Los cambios con recaptura equivalente no se marcan. El !! exige que la jugada mantenga la evaluación y que haya compensación si capturan. Solo en análisis, bots oficiales y práctica local autorizada. Esta actualización no amplía la compatibilidad online.
