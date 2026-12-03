/**
 * Datos del negocio: lo único que cambia de un cliente a otro.
 * El nombre, el color y los íconos de la app instalada están en vite.config.js (manifest).
 */
export const NEGOCIO = {
  nombre: "TU CASE STORE",
  app: "Mi Caja",
  direccion: "Av. Bolivia 461, Santa Cruz",
  /** Nombre de la base de datos en el celular. No cambiarlo después de instalar: se perderían los datos. */
  baseDeDatos: "mi-caja-tu-case-store",
  /** Prefijo de los archivos descargados (Excel, PDF, copias de seguridad). */
  archivo: "tu-case-store",
};
