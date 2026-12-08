# SUEXPRESS

Maqueta interactiva de una boletería de autobuses para Colombia y Venezuela. Permite buscar viajes directos o con conexiones, comparar horarios y tarifas de ejemplo, y simular una compra con selección de asientos por tramo. Los recibos incluyen un código QR por pasajero y tramo y se pueden imprimir o guardar como PDF.

Para recorrer el flujo completo, busca **Bogotá → Caracas** con conexiones. Obtendrás un itinerario de ejemplo con paradas en Cúcuta y San Cristóbal.

La página [`/instalar`](https://suexpress.netlify.app/instalar) permite agregar la demo a la pantalla de inicio desde un navegador compatible. La versión instalada requiere conexión y usa la misma maqueta web; no es un APK.

## Desarrollo local

La aplicación usa React, TypeScript y TanStack Start. Los componentes de interacción se apoyan en Radix UI y las imágenes se sirven con Netlify Image CDN.

Con Node.js 22.13+ o 24 y pnpm instalados, ejecuta:

```sh
pnpm install
netlify dev --port 8889
```

Abre `http://localhost:8889`. Si solo usas `pnpm dev`, el sitio funciona en el puerto 3000, pero las transformaciones de imagen requieren Netlify Dev.

## Alcance

Los horarios, cupos y precios son ilustrativos. La maqueta no consulta inventario, no realiza cobros, no solicita datos personales y no emite pasajes válidos. Los boletos quedan disponibles solo mientras la página permanezca abierta.
