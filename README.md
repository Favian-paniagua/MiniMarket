# Mi Caja · TU CASE STORE

Sistema de ventas para el celular: se vende escaneando con la cámara, el inventario avisa cuando algo se acaba, se abre y se cierra la caja y se ven las ganancias del día, la semana, el mes y el año.

Se instala desde un enlace como una app (ícono en la pantalla, pantalla completa), **funciona sin internet** y no pasa por la Play Store.

- **Enlace de la app:** https://favian-paniagua.github.io/MiniMarket/
- **Plan:** Básico (pago único)
- **Cliente:** TU CASE STORE · Av. Bolivia 461, Santa Cruz

## Funciones

| Sección | Qué hace |
|---|---|
| **Caja** | Apertura con el efectivo inicial. Botón grande para escanear con la cámara (o buscar por nombre), carrito, cobro en efectivo, QR o tarjeta con cálculo del cambio. Los códigos no registrados se pueden dar de alta en el momento. |
| **Productos** | Inventario con foto, categoría, precio, costo y stock. Aviso de **stock bajo** cuando un producto llega a su mínimo. |
| **Dashboard** | Ventas, ganancia, número de ventas y ticket promedio de **Hoy, Semana (lunes a domingo), Mes y Año**, comparados con el periodo anterior. Gráfico por hora, día o mes, más vendidos, formas de pago, stock bajo y últimas ventas (con anulación). **Exportar PDF** del periodo que se está viendo. |
| **Cierre** | Cierre de caja con arqueo del efectivo (total o por billetes y monedas), sobrante o faltante y reporte PDF. Exportación de todas las ventas a Excel. **Copia de seguridad** y restauración. |

## Cómo se guardan los datos

1. **En el celular.** Productos, ventas y cierres se guardan en la base de datos del navegador del celular (IndexedDB). Por eso es rápida y trabaja sin internet. Al abrirse, la app pide al sistema que **no borre** esos datos aunque falte espacio.
2. **Copia de seguridad.** En **Cierre → Copia de seguridad → Guardar copia** se crea un archivo `.json` con todo, fotos incluidas. En el celular se abre "Compartir" para enviarlo a WhatsApp, Drive o correo; en computadora se descarga. Si pasan 7 días sin copia, la tarjeta lo avisa.
3. **Restaurar.** En un celular nuevo (o si se borró el navegador): instalar la app, **Restaurar copia** y elegir el archivo. Reemplaza todos los datos por los de la copia.
4. **Excel.** Además, el historial de ventas se puede exportar a Excel en cualquier momento.

Importante: los datos **no** están en la nube. Si se borran los datos del navegador o se pierde el celular sin una copia guardada, se pierden. Por eso hay que guardar la copia cada semana.

## Instalación en el celular de la clienta

La cámara y la instalación solo funcionan con `https://`, por eso la app se publica en GitHub Pages.

**Android (Chrome)**
1. Abrir el enlace en **Chrome**.
2. Tocar **Instalar app** (o menú ⋮ → **Agregar a la pantalla principal** → Instalar).
3. Abrir **Mi Caja** desde el ícono y permitir la **cámara** la primera vez que se escanea.

**iPhone (Safari)**
1. Abrir el enlace en **Safari** (en Chrome de iPhone no se instala igual).
2. Botón **Compartir** → **Agregar a inicio** → Agregar.
3. Abrir **Mi Caja** desde el ícono y permitir la cámara.

**Primera puesta en marcha (por videollamada)**
1. **Productos**: cargar los productos (escanear el código, nombre, categoría, precio, costo, stock y stock mínimo).
2. **Caja**: abrir la caja con el efectivo inicial y hacer una venta de prueba.
3. **Cierre**: cerrar la caja de prueba y **Guardar copia** para mostrarle cómo se hace.
4. Anular la venta de prueba desde el **Dashboard**.

## Actualizaciones

Cada cambio que se sube a la rama `main` se publica solo en GitHub Pages (`.github/workflows/deploy.yml`). La próxima vez que la clienta abra la app con internet, aparece **"Hay una versión nueva de Mi Caja · Actualizar"**. Nunca se recarga sola a mitad de una venta y los datos no se tocan.

## Adaptarlo a otro cliente

Lo que cambia de un cliente a otro está en pocos lugares:

| Archivo | Qué cambiar |
|---|---|
| `src/config/negocio.js` | Nombre del negocio, dirección, nombre de la base de datos y prefijo de los archivos. |
| `vite.config.js` | Nombre, colores e íconos de la app instalada (manifest). |
| `index.html` | Título y nombre del ícono en iPhone. |
| `src/lib/categorias.js` | Categorías de productos. |
| `public/iconos/` | Íconos (192, 512, maskable 512, 180 para iPhone, 32 y 64). |

No cambiar `baseDeDatos` después de instalar en el celular del cliente: la app abriría una base vacía.

## Desarrollo

Requiere [Node.js](https://nodejs.org) 20 o superior.

```bash
npm install       # dependencias (solo la primera vez)
npm run dev       # http://localhost:5173 (también en la red local con --host)
npm run build     # versión final en dist/
npm run preview   # probar la versión final, con la app instalable
```

### Publicación (una sola vez)

1. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. En **Actions**, esperar a que termine "Publicar en GitHub Pages".

## Estructura

```
src/
  main.jsx                 punto de entrada
  App.jsx                  navegación (Caja, Productos, Dashboard, Cierre)
  index.css                estilos (celular y computadora, modo claro/oscuro)
  config/
    negocio.js             datos del cliente
  db/
    database.js            esquema de la base de datos del celular (Dexie / IndexedDB)
    repositorio.js         productos, ventas, apertura y cierre de caja
  lib/
    respaldo.js            copia de seguridad y restauración
    estadisticas.js        periodos Hoy / Semana / Mes / Año y cálculos del dashboard
    arqueo.js              efectivo esperado, conteo y diferencia
    reporteCierre.js       PDF del cierre
    exportarExcel.js       Excel de ventas e inventario
    categorias.js          categorías de productos
    descargar.js  formato.js  imagen.js  lector.js  sonido.js  bloquearScroll.js
  components/
    Escaner.jsx            cámara en vivo (ZXing)
    CopiaSeguridad.jsx     tarjeta de copia de seguridad
    Actualizacion.jsx      aviso de versión nueva
    Cobro.jsx  ProductoForm.jsx  BuscadorProducto.jsx  Modal.jsx  Avisos.jsx  ...
  pages/
    Caja.jsx  Productos.jsx  Dashboard.jsx  Cierre.jsx
public/iconos/             íconos de la app instalada
```

## Tecnologías

React 19 · Vite · React Router · Dexie.js (IndexedDB) · ZXing (códigos de barras) · Recharts · ExcelJS · jsPDF · Lucide · vite-plugin-pwa (Workbox).

---

Desarrollado por Favian Paniagua. Uso exclusivo de TU CASE STORE.
