# NEBULA STRIKE — C++ Space Shooter

A polished 2D arcade shooter built with C++ and SFML 3. It includes original generated sprite artwork, a space background, sound effects, score, lives, waves, and restart.

## Requirements
- Windows 10/11 64-bit
- MSYS2 UCRT64 terminal
- GCC and SFML 3

## Install dependencies
Open **MSYS2 UCRT64** and run:

```bash
pacman -S mingw-w64-ucrt-x86_64-gcc mingw-w64-ucrt-x86_64-sfml
```

## Build
Extract this ZIP. Open the UCRT64 terminal, `cd` into the extracted `space_shooter_deluxe` folder, then run:

```bash
g++ -std=c++17 src/main.cpp -o NebulaStrike.exe -lsfml-graphics -lsfml-window -lsfml-system -lsfml-audio
```

## Run
Run from the project folder in the same UCRT64 terminal:

```bash
./NebulaStrike.exe
```

Keep the terminal open so Windows can locate the SFML runtime DLLs.

## Controls
- WASD or Arrow keys: move
- Space: shoot
- Enter: restart after game over
- Escape: quit

## Files
- `src/main.cpp` — game source
- `assets/images/` — ship, enemies, bullets, background and explosion atlas
- `assets/audio/` — original generated sound effects and ambient loop
- `assets/fonts.ttf` — bundled font
