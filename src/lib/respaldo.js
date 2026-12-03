import { db } from "../db/database";
import { NEGOCIO } from "../config/negocio";
import { claveDia } from "./formato";
import { descargar } from "./descargar";

/**
 * Copia de seguridad de todos los datos en un solo archivo (.json).
 *
 * Los datos viven en el celular. Esta copia sirve para:
 *  - no perderlos si se borra el navegador, se pierde o se cambia el celular;
 *  - pasarlos a otro celular (Restaurar copia).
 * Incluye productos (con sus fotos), ventas, aperturas y cierres de caja.
 */

const TABLAS = ["productos", "ventas", "aperturas", "cierres"];
const FORMATO = "mi-caja-copia";
const VERSION = 1;
const CLAVE_ULTIMA = "mi-caja-ultima-copia";
export const DIAS_AVISO = 7;   // a partir de estos días sin copia se muestra el aviso

const aDataUrl = (blob) => new Promise((ok, mal) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.onerror = () => mal(r.error);
  r.readAsDataURL(blob);
});

const aBlob = async (dataUrl) => (await fetch(dataUrl)).blob();

/** Fecha (ms) de la última copia guardada en este celular, o null. */
export function ultimaCopia() {
  try { return Number(localStorage.getItem(CLAVE_ULTIMA)) || null; } catch { return null; }
}

function anotarCopia() {
  try { localStorage.setItem(CLAVE_ULTIMA, String(Date.now())); } catch { /* sin almacenamiento: no pasa nada */ }
}

/** Arma el archivo de la copia. */
export async function crearCopia() {
  const datos = {};
  for (const t of TABLAS) datos[t] = await db[t].toArray();
  datos.productos = await Promise.all(datos.productos.map(async (p) => (
    p.imagen instanceof Blob ? { ...p, imagen: await aDataUrl(p.imagen) } : p
  )));
  const copia = { formato: FORMATO, version: VERSION, negocio: NEGOCIO.nombre, creada: new Date().toISOString(), ...datos };
  const nombre = `${NEGOCIO.archivo}-copia-${claveDia(new Date())}.json`;
  return new File([JSON.stringify(copia)], nombre, { type: "application/json" });
}

/**
 * Guarda la copia: en el celular abre "Compartir" (WhatsApp, Drive, Gmail…);
 * si no se puede compartir, la descarga.
 * Devuelve "compartida", "descargada" o "cancelada".
 */
export async function guardarCopia() {
  const archivo = await crearCopia();
  if (navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], title: `Copia de ${NEGOCIO.nombre}` });
      anotarCopia();
      return "compartida";
    } catch (e) {
      if (e.name === "AbortError") return "cancelada";
      // Otro error (p. ej. se perdió el permiso del toque): se descarga
    }
  }
  descargar(archivo.name, archivo);
  anotarCopia();
  return "descargada";
}

/** Lee un archivo de copia y reemplaza todos los datos del celular. */
export async function restaurarCopia(archivo) {
  let copia;
  try { copia = JSON.parse(await archivo.text()); }
  catch { throw new Error("El archivo no se puede leer. Elige una copia .json de Mi Caja."); }
  if (copia?.formato !== FORMATO || !Array.isArray(copia.productos) || !Array.isArray(copia.ventas)) {
    throw new Error("Ese archivo no es una copia de seguridad de Mi Caja.");
  }
  const productos = await Promise.all(copia.productos.map(async (p) => (
    typeof p.imagen === "string" && p.imagen.startsWith("data:") ? { ...p, imagen: await aBlob(p.imagen) } : { ...p, imagen: null }
  )));
  const datos = { ...copia, productos };
  await db.transaction("rw", TABLAS.map((t) => db[t]), async () => {
    for (const t of TABLAS) {
      await db[t].clear();
      await db[t].bulkAdd(Array.isArray(datos[t]) ? datos[t] : []);
    }
  });
  return { productos: productos.length, ventas: copia.ventas.length, creada: copia.creada };
}
