# Enchantents SOP de Cotización

> **Última actualización**: 2026-06-09
> **Fuente**: Jairo (directiva)

---

## Fórmula de Precios

### Para cotizaciones de materiales (sin instalación):

1. **Materiales**: Suma de todos los materiales a precio de costo (de hoja de materiales Google Sheets)
2. **Mano de obra**: Horas estimadas × tarifa promedio ($27/hr aprox, de hoja de materiales)
3. **Indirectos**: 140% del costo de mano de obra
4. **Costo total** = Materiales + Mano de obra + Indirectos
5. **Precio de venta** = Costo total × 3
6. **IVA**: 16% sobre el precio de venta

### Instalación:
- **Siempre se cobra aparte**. No se incluye en la cotización de materiales.

### Regla CRÍTICA — Información para el cliente (directiva Jairo 2026-06-09)

**NUNCA compartir los cálculos internos (fórmula ×3, desglose de MO, indirectos, márgenes) con el cliente.**

Lo que SÍ se muestra al cliente:
- Lista de materiales que va a recibir (con cantidades)
- Precio por línea item
- Instalación (si aplica)
- Total + IVA

Lo que NUNCA se muestra al cliente:
- La fórmula de precios (materiales + MO + indirectos × 3)
- Los costos de mano de obra
- Los indirectos (140% de MO)
- El margen o multiplicador
- Cualquier referencia a "costo" interno

**Esto aplica a:** cotizaciones en Zoho Books (notes, description), emails, PDFs, WhatsApp, cualquier comunicación con el cliente.

### Notas:
- Los precios de materiales salen de la hoja de Google Sheets (ID: `1MdSlpgMaAzCDAtIVjAkHpyu9bvoiWJ0ZmYHWOeOBOfM`, hoja "materiales", gid=225453467)
- Acceso via `gog` CLI con `GOG_KEYRING_PASSWORD` del archivo `.env`
- Si un material no está en la hoja, buscar en MercadoLibre o confirmar con proveedor
- Las armellas tensionadoras ($45/ea) son precio estimado — no están en la hoja de materiales

---

## Fórmula rápida

```
Materiales = Σ (item × precio_unitario)
MO = horas × $27/hr
Indirectos = MO × 1.40
Costo = Materiales + MO + Indirectos
Precio = Costo × 3
Total = Precio × 1.16 (IVA)
```

---

## Items de Mano de Obra (de hoja de materiales)

| Actividad | Tarifa/hr MXN |
|-----------|---------------|
| Corte | $29.00 |
| Costura | $27.50 |
| Herrería | $24.21 |

---

## Items de Indirectos (de hoja de materiales, referencia)

| Concepto | Costo MXN |
|----------|-----------|
| Envío de material | $2,555.90 |
| Fletes | $231.72 |
| Shipping | $2,475.17 |
| Instalación (proyecto grande) | $17,000.00 |
| Instalación (unit) | $2,000.00 |

---

*Este SOP reemplaza cualquier estimación previa de precios en cotizaciones.*
