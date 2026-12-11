<p align="center">
  <img src="assets/icon.png" width="96" alt="Logo de Generex">
</p>

<h1 align="center">Generex</h1>

<p align="center">
  Crea códigos QR, guárdalos y ordénalos en tu colección. App para Android.
</p>

<p align="center">
  <a href="https://github.com/MAntonio10/generex/releases/latest"><b>⬇ Descargar APK</b></a>
</p>

## Capturas

| Generar | Colección | Detalle | Eliminar |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/generado.png" width="200" alt="Pantalla Generar con un QR recién creado"> | <img src="docs/screenshots/coleccion.png" width="200" alt="Colección en lista"> | <img src="docs/screenshots/detalle.png" width="200" alt="Fila desplegada con el QR y los botones Descargar y Eliminar"> | <img src="docs/screenshots/eliminar.png" width="200" alt="Hoja de confirmación para eliminar"> |

## Qué hace

- **Generar:** escribe un enlace, teléfono o texto, ponle nombre y elige el color de tinta. Al pulsar **Generar** aparece el QR, se guarda en tu colección y el botón cambia a **Descargar** para guardarlo como imagen en la galería.
- **Colección:** lista compacta con búsqueda por nombre o contenido y orden por recientes, antiguos, A–Z o Z–A. Toca una fila para ver el QR en grande, descargarlo o eliminarlo.
- Todo se guarda en el teléfono; no necesita cuenta ni conexión.

## Instalación

1. Descarga `Generex-vX.Y.Z.apk` desde [Releases](https://github.com/MAntonio10/generex/releases/latest) en tu teléfono Android.
2. Ábrelo y, si Android lo pide, permite instalar apps de origen desconocido.

## Desarrollo

Hecho con [Expo](https://expo.dev) (SDK 58), Expo Router y Reanimated.

```bash
npm install
npx expo start          # abrir en Expo Go o en un build de desarrollo
npx tsc --noEmit        # tipos
npx expo lint           # lint
```

Compilar el APK con EAS:

```bash
npx eas-cli build -p android --profile preview
```

## Licencia

[MIT](LICENSE)
