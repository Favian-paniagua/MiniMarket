/**
 * Categorías de productos de TU CASE STORE. Para agregar o renombrar una, cámbiala aquí
 * (y su ícono en components/MiniaturaProducto.jsx).
 * Un producto con una categoría que no está en la lista (o sin categoría) se trata como "Otros".
 *
 * Qué va en cada una:
 *  - Abarrotes ............ arroz, fideo, avena, maicena, aceite, salsa soya, flan, gelatina
 *  - Café y té ............ café (vidrio, sachets, bote), té en saquitos
 *  - Enlatados ............ choclo, atún, sardina
 *  - Galletas y panetones . galletas (varios tipos), budines, panetones
 *  - Golosinas ............ golosinas, chupetes en palito, chocolate en barra, masticables
 *  - Snacks ............... nachos, papas fritas
 *  - Bebidas .............. soda, jugos
 *  - Bebidas alcohólicas .. cerveza, ron, fernet
 *  - Limpieza ............. jabón en polvo, jabón en barra, lavavajillas
 *  - Higiene personal ..... jaboncillos, pasta dental, cepillos, enjuague bucal, desodorantes
 *                           (barra, espray, rollo), papel higiénico, toallas higiénicas, toallas diarias, talco
 */
export const CATEGORIAS = [
  "Abarrotes",
  "Café y té",
  "Enlatados",
  "Galletas y panetones",
  "Golosinas",
  "Snacks",
  "Bebidas",
  "Bebidas alcohólicas",
  "Limpieza",
  "Higiene personal",
  "Otros",
];

export const OTROS = "Otros";

/** Categoría válida de un producto o de un producto vendido. */
export const categoriaDe = (x) => (x && CATEGORIAS.includes(x.categoria) ? x.categoria : OTROS);
