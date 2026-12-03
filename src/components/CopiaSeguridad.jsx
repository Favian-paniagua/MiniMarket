import { useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/database";
import { guardarCopia, restaurarCopia, ultimaCopia, DIAS_AVISO } from "../lib/respaldo";
import { useAvisos } from "./Avisos";
import { DatabaseBackup, FolderOpen, ShieldCheck, TriangleAlert } from "lucide-react";

const DIA = 864e5;

/** Tarjeta "Copia de seguridad": guardar todos los datos en un archivo y restaurarlos. */
export default function CopiaSeguridad() {
  const { avisar, confirmar } = useAvisos();
  const [ultima, setUltima] = useState(ultimaCopia);
  const [ocupado, setOcupado] = useState(false);
  const entrada = useRef(null);
  const hayDatos = useLiveQuery(async () => (await db.productos.count()) + (await db.ventas.count()) > 0, [], false);

  const dias = ultima ? Math.floor((Date.now() - ultima) / DIA) : null;
  const atrasada = hayDatos && (dias == null || dias >= DIAS_AVISO);

  async function guardar() {
    setOcupado(true);
    try {
      const r = await guardarCopia();
      if (r === "cancelada") return;
      setUltima(ultimaCopia());
      avisar(r === "compartida" ? "Copia enviada" : "Copia descargada en tu celular", 3000);
    } catch (e) {
      avisar("No se pudo crear la copia: " + e.message, 4000);
    } finally { setOcupado(false); }
  }

  async function elegido(e) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    const ok = await confirmar(
      "¿Restaurar esta copia?",
      "Se reemplazarán TODOS los datos de este celular (productos, ventas y cierres) por los de la copia. Esto no se puede deshacer.",
      { boton: "Restaurar", peligro: true },
    );
    if (!ok) return;
    setOcupado(true);
    try {
      const r = await restaurarCopia(archivo);
      const fecha = r.creada ? new Date(r.creada).toLocaleDateString("es-BO", { day: "numeric", month: "long", year: "numeric" }) : "";
      avisar(`Copia${fecha ? " del " + fecha : ""} restaurada: ${r.productos} productos y ${r.ventas} ventas`, 4500);
    } catch (err) {
      avisar(err.message, 4500);
    } finally { setOcupado(false); }
  }

  return (
    <div className="card pad mt">
      <h2>Copia de seguridad</h2>
      <p className="sub" style={{ marginTop: 0 }}>
        Tus datos se guardan <b>solo en este celular</b>. Guarda una copia cada semana y envíala a tu WhatsApp, Drive o correo:
        si cambias de celular o se borra el navegador, la restauras y no pierdes nada.
      </p>
      <div className={"copia-estado " + (atrasada ? "atrasada" : "ok")} role="status">
        {atrasada ? <TriangleAlert size={18} /> : <ShieldCheck size={18} />}
        <span>
          {dias == null ? "Todavía no guardaste ninguna copia."
            : dias === 0 ? "Última copia: hoy."
            : dias === 1 ? "Última copia: ayer."
            : `Última copia: hace ${dias} días.`}
          {atrasada && dias != null && " Es momento de guardar otra."}
        </span>
      </div>
      <div className="row mt2" style={{ flexWrap: "wrap" }}>
        <button className={"btn" + (atrasada ? " primary" : "")} onClick={guardar} disabled={ocupado}>
          {ocupado ? <span className="spin" /> : <DatabaseBackup size={18} />} Guardar copia
        </button>
        <button className="btn ghost" onClick={() => entrada.current?.click()} disabled={ocupado}>
          <FolderOpen size={18} /> Restaurar copia
        </button>
        <input ref={entrada} type="file" accept="application/json,.json" hidden onChange={elegido} />
      </div>
    </div>
  );
}
