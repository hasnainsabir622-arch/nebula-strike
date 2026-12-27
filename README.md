# NEBULA STRIKE

A space shooter with two editions:
- **Browser Edition:** HTML5 Canvas and JavaScript. No install required.
- **C++ Edition:** original desktop game built with C++ and SFML 3.

## Play online with GitHub Pages

1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main**, folder **/ (root)**, then Save.
4. After publishing, play at: https://hasnainsabir622-arch.github.io/nebula-strike/

Controls: WASD / arrow keys to move, Space to fire, P to pause. On touch screens, drag to move and fire. Best score is saved in your browser.

## Run locally

Open `index.html` in a modern browser. If your browser blocks local assets, run `python -m http.server 8000` from the repository folder and visit `http://localhost:8000`.

## Build the C++ desktop edition (optional)

Requirements: Windows 10/11, MSYS2 UCRT64, GCC and SFML 3. Install dependencies:
```bash
pacman -S mingw-w64-ucrt-x86_64-gcc mingw-w64-ucrt-x86_64-sfml
```
Compile from the repository root:
```bash
g++ -std=c++17 src/main.cpp -o NebulaStrike.exe -lsfml-graphics -lsfml-window -lsfml-system -lsfml-audio
```
Run with `./NebulaStrike.exe`. C++ source and original assets remain in the repository.
