# Neon Blocks

Python 3.12 + FastAPI serving a browser-native single-page Tetris game.

## Run

```sh
cd /home/kilroy/prj/tetris
uv sync
uv run tetris
```

Open http://127.0.0.1:8000. For development, `uv run uvicorn tetris:app --reload`.

## Controls

Arrow keys / WASD move and soft drop; Up/W/X rotates; Space hard drops; C/Shift holds a piece; P/Esc pauses; R restarts; Enter starts or restarts.

Features include all seven tetrominoes, wall-kick rotation, next/hold previews, ghost piece, line clearing, increasing speed/levels, scoring, local best score, pause/restart/game-over overlays, responsive dark arcade UI, and a JSON health endpoint.
