# MaPlayer para Linux

Reproductor de audio local y radios online, por Macroamd. Versión de escritorio hecha con Electron.

## Descargar

La versión compilada (`MaPlayer-1.7.0-x86_64.AppImage`) está en la página de [Releases](https://github.com/macroamd/MaPlayer-Linux/releases).

```bash
chmod +x MaPlayer-1.7.0-x86_64.AppImage
./MaPlayer-1.7.0-x86_64.AppImage
```

## Estructura

- `main.js`: proceso principal de Electron (ventana sin marco, maximizada al abrir).
- `preload.js`: puente seguro que expone solo los controles de ventana.
- `app/`: la interfaz (HTML, manifest, service worker e iconos).
- `assets/`: iconos de la aplicación (`IconApp.png`, `IconApp.ico`).

## Ejecutar desde el código

```bash
npm install
npm start
```

## Compilar la AppImage

```bash
npm install
npm run dist
```

El resultado queda en `dist/MaPlayer-<versión>-x86_64.AppImage`.
