# Teyoapa - Sistema de Memorias
*Ubicación de archivos de memoria para el rancho Teyoapa*

---

## Estructura de Datos
- `animales.md`: Inventario completo de animales (177 registrados)
- `bitacora-resumen.md`: Eventos históricos relevantes por animal
- `eventos-resumen.md`: Eventos recientes y formato para nuevas entradas
- `galeras.md`: Configuración de galeras y asignaciones
- `salud.md`: Registro de tratamientos, vacunas, selenio
- `reproduccion.md`: Pariciones, cargas, montas, empadres

## Especies en el Rancho
- **Caprino** (cabras): Alpina, Saneen, Toggenburg
- **Ovino** (ovejas): Pelibuey, Khatadyn, Dorper
- **Bovino** (ganado): Jersey, Holstein
- **Porcino** (cerdos): Yorkshire

## Categorías de Eventos (de Bitácora)
- **reproduccion** — cargada, paricion, empadre, inseminada, celo
- **medicamento** — desparasitante (ivermectina, albendazol), vitaminas, sulfa, mastex, ubricina
- **enfermedad** — diarrea, mastitis
- **alta** — nacimiento, llegada
- **vacunacion** — triple bovina

## ID de Hojas Google
- **Bitácora:** `1nTck3LAGpg7DS4BxLurvDajs636oDsVY6ZA9OhhuAmQ`
- Hojas: bitacora, ficha, bajas, especies, categorias, estados

*Última sincronización: 2026-02-21*

## ️ REGLAS DE FORMATO PARA ENTRADAS A BITÁCORA
**Columna E (Identificador):**
- Usar SOLO el número del animal (ej: `22`, `03`)
- Si no hay número, usar el nombre (ej: `Canela`)
- **CRÍTICO:** Escribir como texto con apostrofe (`'22`) — Google Sheets auto-convierte números y pierde ceros a la izquierda

**Columnas requeridas en orden:**

A, Campo=ID UUID, Ejemplo=`fedbb556`
B, Campo=Timestamp, Ejemplo=`02/24/2026 14:33:21`
C, Campo=Fecha, Ejemplo=`22-Feb-2026`
D, Campo=ID Ficha, Ejemplo=`72654f4b`
E, Campo=Identificador, Ejemplo=`'22` (número) o `Canela` (nombre si no hay número)
F, Campo=Categoría, Ejemplo=`reproduccion`
G, Campo=Suceso, Ejemplo=`aborto`
H, Campo=Suceso 2, Ejemplo=`ordeña`, `monta directa`, etc.
I, Campo=Suceso 3, Ejemplo=—
J, Campo=Suceso 4, Ejemplo=—
K, Campo=Notas, Ejemplo=Texto libre

**Comando gog para añadir fila:**
```bash
gog sheets append <sheetId> "bitacora!A:K" \
 --values-json '[
 ["ID","timestamp","fecha","id-ficha","identificador","categoria","suceso","suceso2","suceso3","suceso4","notas"]
 ]' \
 --insert INSERT_ROWS
```

*Nota: Para identificador con apostrofe, usar `"\'22"` en el JSON.*