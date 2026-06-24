import subprocess, sys, re
from datetime import datetime, timedelta

SHEET_SCRIPT = "/Users/clawdbot/clawd/workspace/teyoapa/scripts/sheet-ops.py"
GESTATION = {"caprino": 150, "ovino": 147, "bovino": 283, "porcino": 114}

def run(sheet, rng):
    cmd = ["python3", SHEET_SCRIPT, "read", sheet, rng]
    try:
        out = subprocess.check_output(cmd, stderr=subprocess.STDOUT, text=True)
    except subprocess.CalledProcessError as e:
        return [], str(e)
    rows = []
    for line in out.splitlines():
        if line.strip():
            rows.append(line.split("\t"))
    return rows, ""

def parse_date(s):
    for fmt in ("%d-%b-%Y", "%d-%m-%Y", "%m/%d/%Y", "%Y-%m-%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(s.strip(), fmt).date()
        except Exception:
            pass
    return None

def species_label(e):
    e = (e or "").lower()
    if e in ("caprino", "cabra"): return "cabra(s)"
    if e in ("ovino", "borrego", "oveja"): return "borrego(s)/oveja(s)"
    if e in ("bovino", "vaca", "buey"): return "vaca(s)/bovino(s)"
    if e in ("porcino", "cerdo"): return "cerdo(s)/porcino(s)"
    if e in ("canino", "perro"): return "perro(s)"
    if e in ("felino", "gato"): return "gato(s)"
    return e or "?"

def compute_birth_window(fecha_str, especie):
    d = parse_date(fecha_str)
    if not d:
        return None
    g = GESTATION.get((especie or "").lower(), 150)
    due = d + timedelta(days=g)
    return due

def main():
    today = datetime.today().date()
    week_end = today + timedelta(days=7)

    ficha_rows, f_err = run("ficha", "A1:Z500")
    bitacora_rows, b_err = run("bitacora", "A1:Z500")
    if f_err or b_err:
        print("ERROR leyendo hojas. Revisar script/sheet-ops.py")
        sys.exit(0)

    # Build animal index from ficha
    animals = {}
    header = None
    for row in ficha_rows:
        if header is None:
            header = [h.strip().lower() for h in row]
            continue
        rec = dict(zip(header, row))
        aid = rec.get("id") or rec.get("identificador") or ""
        if aid:
            animals[aid] = rec

    # Aggregate counts and flags
    counts = {}
    births = []
    alerts = []
    missing = []
    seen_animals = set()

    # Scan bitacora for mating/health events
    bit_header = None
    for row in bitacora_rows:
        if bit_header is None:
            bit_header = [h.strip().lower() for h in row]
            continue
        rec = dict(zip(bit_header, row))
        aid = rec.get("id ficha") or rec.get("idficha") or ""
        ident = rec.get("identificador", "")
        especie = rec.get("especie", "")
        categoria = rec.get("categoria", "")
        suceso = rec.get("suceso", "") or rec.get("suceso 2", "") or ""
        fecha_raw = rec.get("fecha", "")
        nombre = animals.get(aid, {}).get("nombre", ident)

        if not especie:
            continue
        counts.setdefault(especie.lower(), {"activas": 0})
        counts[especie.lower()]["activas"] += 1
        seen_animals.add(aid or ident)

        # Births due this week
        if categoria and suceso and any(k in (categoria + " " + suceso).lower() for k in ["empadre", "inseminacion", "monta directa", "paricion"]):
            due = compute_birth_window(fecha_raw, especie)
            if due and today <= due <= week_end:
                births.append(f"{species_label(especie)} — {nombre or ident} — {due.strftime('%d-%b-%Y')}")

        # Active health alerts
        if categoria and any(k in categoria.lower() for k in ["enfermedad", "medicamento", "baja", "mastitis", "prueba"]):
            alerts.append(f"{species_label(especie)} {nombre or ident}: {suceso or categoria}")

    # Missing ficha data
    for aid, rec in animals.items():
        missing_fields = []
        for field in ["nombre", "fecha de nacimiento", "padre", "madre"]:
            if not rec.get(field, "").strip():
                missing_fields.append(field)
        if missing_fields:
            missing.append(f"{species_label(rec.get('especie',''))} {rec.get('identificador', aid)}: falta {', '.join(missing_fields)}")

    # Build brief
    resumen_parts = []
    for esp, data in sorted(counts.items()):
        resumen_parts.append(f"{species_label(esp)} {data['activas']}")
    resumen = "RESUMEN: " + "; ".join(resumen_parts) if resumen_parts else "RESUMEN: sin datos"

    partos = "🤰 PARTOS ESTA SEMANA: " + ("; ".join(births) if births else "Ninguno")
    alertas = "🔥 ALERTAS + DATOS FALTANTES: " + "; ".join(alerts[:3] + missing[:2]) if (alerts or missing) else "🔥 Sin alertas"
    pregunta = "🔎 PREGUNTA: ¿Actualizaron fichas y bitácora hoy?"

    print("\n".join([resumen, partos, alertas, pregunta]))

if __name__ == "__main__":
    main()
