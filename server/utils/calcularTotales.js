import { Prisma } from '@prisma/client';

// Cálculo único de los totales de un pedido (puro, sin BD para poder probarlo):
//   base imponible = subtotal + envío
//   IVA            = base imponible × (iva% / 100)
//   total          = base imponible + IVA
// Usa Decimal para no perder precisión monetaria.
export function calcularTotales({ subtotal = 0, costoEnvio = 0, ivaPorcentaje = 15 } = {}) {
  const sub = new Prisma.Decimal(subtotal ?? 0);
  const envio = new Prisma.Decimal(costoEnvio ?? 0);
  const iva = new Prisma.Decimal(ivaPorcentaje ?? 0);
  const baseImponible = sub.add(envio);
  const ivaValor = baseImponible.mul(iva).div(100);
  const total = baseImponible.add(ivaValor);
  return { subtotal: sub, costoEnvio: envio, baseImponible, ivaPorcentaje: iva, ivaValor, total };
}
