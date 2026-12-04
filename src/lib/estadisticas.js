import { claveDia, inicioDelDia, sumarDias, dosDigitos, r2 } from "./formato";

export const RANGOS = [
  { id: "hoy", nombre: "Hoy" },
  { id: "semana", nombre: "Semana" },
  { id: "mes", nombre: "Mes" },
  { id: "anio", nombre: "Año" },
];

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const lunesDe = (d) => sumarDias(inicioDelDia(d), -((d.getDay() + 6) % 7));   // getDay: 0 = domingo

/**
 * Periodo elegido y el anterior para comparar.
 *  - Hoy: el día; se compara con ayer.
 *  - Semana: de lunes a domingo; se compara con los mismos días de la semana pasada.
 *  - Mes: del 1 a hoy; se compara con el mismo tramo del mes pasado.
 *  - Año: de enero a diciembre (gráfico por mes); se compara con el mismo tramo del año pasado.
 * Así la comparación es justa aunque el periodo todavía no haya terminado.
 */
export function periodo(rango, ahora = new Date()) {
  const hoy = inicioDelDia(ahora);
  const manana = sumarDias(hoy, 1);
  switch (rango) {
    case "hoy":
      return { inicio: hoy, fin: manana, inicioPrev: sumarDias(hoy, -1), finPrev: hoy, etiquetaPrev: "ayer" };
    case "semana": {
      const inicio = lunesDe(ahora);
      const transcurridos = Math.round((manana - inicio) / 864e5);
      return { inicio, fin: sumarDias(inicio, 7), inicioPrev: sumarDias(inicio, -7), finPrev: sumarDias(inicio, -7 + transcurridos),
        etiquetaPrev: "la semana pasada" };
    }
    case "anio": {
      const inicio = new Date(ahora.getFullYear(), 0, 1);
      return { inicio, fin: new Date(ahora.getFullYear() + 1, 0, 1),
        inicioPrev: new Date(ahora.getFullYear() - 1, 0, 1), finPrev: new Date(ahora.getFullYear() - 1, ahora.getMonth(), ahora.getDate() + 1),
        etiquetaPrev: "el año pasado" };
    }
    default: {
      const inicio = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
      const inicioPrev = new Date(ahora.getFullYear(), ahora.getMonth() - 1, 1);
      const diasMesPrev = new Date(ahora.getFullYear(), ahora.getMonth(), 0).getDate();
      const finPrev = sumarDias(inicioPrev, Math.min(ahora.getDate(), diasMesPrev));
      return { inicio, fin: manana, inicioPrev, finPrev, etiquetaPrev: "el mes pasado" };
    }
  }
}

/** Nombre del periodo mostrado: "Miércoles, 3 de diciembre de 2026", "Semana del 30 nov al 6 dic", "Diciembre de 2026", "Año 2026". */
export function nombrePeriodo(rango, p) {
  const f = (d, o) => d.toLocaleDateString("es-BO", o).replace(/\./g, "");
  const may = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  if (rango === "hoy") return may(f(p.inicio, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  if (rango === "semana") return `Semana del ${f(p.inicio, { day: "numeric", month: "short" })} al ${f(sumarDias(p.fin, -1), { day: "numeric", month: "short" })}`;
  if (rango === "anio") return `Año ${p.inicio.getFullYear()}`;
  return may(f(p.inicio, { month: "long", year: "numeric" }));
}

export const entre = (ventas, a, b) => ventas.filter((v) => v.ts >= a.getTime() && v.ts < b.getTime());

export function resumen(ventas) {
  const total = ventas.reduce((a, v) => a + (v.total || 0), 0);
  const costo = ventas.reduce((a, v) => a + (v.costoTotal || 0), 0);
  return {
    total, costo,
    ganancia: total - costo,
    tieneCosto: ventas.some((v) => (v.costoTotal || 0) > 0),
    n: ventas.length,
    ticket: ventas.length ? total / ventas.length : 0,
    unidades: ventas.reduce((a, v) => a + (v.unidades || 0), 0),
  };
}

/** Serie para el gráfico: por hora (hoy), por día (semana y mes) o por mes (año). */
export function serie(rango, ventas, p) {
  const punto = (etiqueta, detalle, vs) => ({ etiqueta, detalle, n: vs.length, total: r2(vs.reduce((a, v) => a + (v.total || 0), 0)) });
  if (rango === "hoy") {
    const horas = ventas.map((v) => v.hora);
    const h0 = Math.min(7, ...horas), h1 = Math.max(21, ...horas);
    const out = [];
    for (let h = h0; h <= h1; h++) out.push(punto(dosDigitos(h) + "h", `${dosDigitos(h)}:00 – ${dosDigitos(h)}:59`, ventas.filter((v) => v.hora === h)));
    return out;
  }
  if (rango === "anio") {
    const y = p.inicio.getFullYear();
    return MESES.map((m, i) => {
      const a = new Date(y, i, 1).getTime(), b = new Date(y, i + 1, 1).getTime();
      const largo = new Date(y, i, 1).toLocaleDateString("es-BO", { month: "long" });
      return punto(m, largo.charAt(0).toUpperCase() + largo.slice(1) + " " + y, ventas.filter((v) => v.ts >= a && v.ts < b));
    });
  }
  const out = [];
  for (let d = new Date(p.inicio); d < p.fin; d = sumarDias(d, 1)) {
    const k = claveDia(d);
    const etiqueta = rango === "semana"
      ? d.toLocaleDateString("es-BO", { weekday: "short", day: "numeric" }).replace(".", "")
      : d.toLocaleDateString("es-BO", { day: "numeric", month: "short" }).replace(".", "");
    out.push(punto(etiqueta, d.toLocaleDateString("es-BO", { weekday: "long", day: "numeric", month: "long" }), ventas.filter((v) => v.dia === k)));
  }
  return out;
}

export function masVendidos(ventas, limite = 8) {
  const m = new Map();
  for (const v of ventas) for (const i of v.items || []) {
    const k = i.productoId ?? i.codigo;
    const a = m.get(k) || { nombre: i.nombre, unidades: 0, total: 0 };
    a.unidades += i.cantidad || 0;
    a.total += (i.precio || 0) * (i.cantidad || 0);
    m.set(k, a);
  }
  return [...m.values()].sort((a, b) => b.total - a.total).slice(0, limite);
}

export const METODOS = {
  efectivo: { nombre: "Efectivo", color: "var(--s1)" },
  qr: { nombre: "QR", color: "var(--s2)" },
  tarjeta: { nombre: "Tarjeta", color: "var(--s3)" },
};

export function porMetodo(ventas) {
  return Object.entries(METODOS).map(([id, m]) => {
    const vs = ventas.filter((v) => v.metodo === id);
    return { id, ...m, total: vs.reduce((a, v) => a + v.total, 0), n: vs.length };
  });
}
