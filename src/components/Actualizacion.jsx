import { useRegisterSW } from "virtual:pwa-register/react";
import { RefreshCw } from "lucide-react";

/**
 * Deja la app guardada en el celular para que abra sin internet.
 * Cuando se publica una versión nueva, muestra una barra; se aplica al tocar "Actualizar"
 * (así nunca se recarga sola a mitad de una venta). Los datos no se tocan.
 */
export default function Actualizacion() {
  const { needRefresh: [hayNueva], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registro) {
      if (registro) setInterval(() => registro.update().catch(() => {}), 60 * 60 * 1000);   // revisa cada hora
    },
  });

  if (!hayNueva) return null;
  return (
    <div className="actualizacion" role="status">
      <span>Hay una versión nueva de Mi Caja.</span>
      <button className="btn primary" onClick={() => updateServiceWorker(true)}><RefreshCw size={16} />Actualizar</button>
    </div>
  );
}
