#!/usr/bin/env python3
"""
Teyoapa Pregnancy & Birth Tracker
Tracks pregnancies with milestones for goats and cows
"""

from datetime import datetime, timedelta

# Current pregnancies - manually tracked with status
# Updated: 2026-02-23
PREGNANCIES = [
    {
        "id": "5e97017b",
        "name": "Chachanuda",
        "type": "caprino",
        "empadre_date": "25-Nov-2025",
        "sire": "Pelon",
        "status": "active",  # active, sold, died
        "notes": ""
    },
    {
        "id": "75cf58fe", 
        "name": "Canela",
        "type": "caprino",
        "empadre_date": "25-Nov-2025",
        "sire": "Pelon",
        "status": "sacrificed",  # Jairo said sacrificed
        "notes": "Sacrificada"
    },
    {
        "id": "ee4b5bc0",
        "name": "Delfina",
        "type": "bovino",
        "empadre_date": "20-Jul-2025",
        "sire": "Richard",
        "status": "active",
        "notes": ""
    },
    {
        "id": "7c627c9c",
        "name": "Tomasa",
        "type": "caprino",
        "empadre_date": "2-Dec-2025",
        "sire": "Cuernos",
        "status": "active",
        "notes": ""
    },
    {
        "id": "d009a158",
        "name": "Palomita",
        "type": "caprino",
        "empadre_date": "9-Dec-2025",
        "sire": "Pelon",
        "status": "active",
        "notes": ""
    },
]

# Gestation periods (days)
GESTATION = {
    "caprino": 150,  # Goats: ~5 months
    "bovino": 280,   # Cows: ~9 months
}

# Milestones (days before birth)
MILESTONES = {
    "dry_off": 60,        # 2 months before - stop milking
    "increase_feed": 30,  # 1 month before - increase feed
    "maternity": 14,      # 2 weeks before - move to maternity
    "birth": 0,          # Due date
}

def parse_date(date_str):
    """Parse date string"""
    for fmt in ["%d-%b-%Y", "%d-%m-%Y"]:
        try:
            return datetime.strptime(date_str.strip(), fmt)
        except:
            continue
    return None

def get_milestones(due_date):
    """Calculate milestone dates"""
    return {
        "dry_off": due_date - timedelta(days=MILESTONES["dry_off"]),
        "increase_feed": due_date - timedelta(days=MILESTONES["increase_feed"]),
        "maternity": due_date - timedelta(days=MILESTONES["maternity"]),
        "birth": due_date,
    }

def check_milestones(due_date, today):
    """Check which milestones are upcoming"""
    milestones = get_milestones(due_date)
    alerts = []
    
    for name, date in milestones.items():
        days_until = (date - today).days
        
        if name == "dry_off":
            if days_until <= 0 and days_until > -7:
                alerts.append(f"🛑 SECAR AHORA - {abs(days_until)} días pasado")
            elif days_until > 0 and days_until <= 7:
                alerts.append(f"🛑 SECAR esta semana")
        elif name == "increase_feed":
            if days_until <= 0 and days_until > -7:
                alerts.append(f"🍽️ AUMENTAR ALIMENTO - {abs(days_until)} días pasado")
            elif days_until > 0 and days_until <= 7:
                alerts.append(f"🍽️ AUMENTAR ALIMENTO esta semana")
        elif name == "maternity":
            if days_until <= 0 and days_until > -7:
                alerts.append(f"🏠 MATERNIDAD AHORA - {abs(days_until)} días pasado")
            elif days_until > 0 and days_until <= 7:
                alerts.append(f"🏠 MATERNIDAD esta semana")
        elif name == "birth":
            if days_until < 0:
                alerts.append(f"⚠️ PARTO ATRASADO - {abs(days_until)} días")
            elif days_until == 0:
                alerts.append(f"🚨 PARTO HOY!")
            elif days_until <= 7:
                alerts.append(f"🚨 PARTO esta semana")
    
    return alerts

def main():
    today = datetime(2026, 2, 23)
    
    print("🐐 EMBARAZOS - TEYOAPA")
    print("=" * 60)
    print(f"Fecha: {today.strftime('%d-%b-%Y')}")
    print()
    
    active_pregnancies = [p for p in PREGNANCIES if p["status"] == "active"]
    
    if not active_pregnancies:
        print("No hay embarazos activos")
        return
    
    # Check for any alerts
    all_alerts = []
    
    for p in active_pregnancies:
        gestation_days = GESTATION.get(p["type"], 150)
        empadre = parse_date(p["empadre_date"])
        
        if not empadre:
            continue
            
        due_date = empadre + timedelta(days=gestation_days)
        days_until = (due_date - today).days
        
        type_emoji = "🐄" if p["type"] == "bovino" else "🐐"
        
        print(f"{type_emoji} {p['name']} (ID: {p['id']})")
        print(f"   Empadre: {p['empadre_date']} | Due: {due_date.strftime('%d-%b-%Y')} | {days_until} días")
        print(f"   Padre: {p['sire']}")
        
        # Check milestones
        alerts = check_milestones(due_date, today)
        if alerts:
            for a in alerts:
                print(f"   ⚠️ {a}")
                all_alerts.append(f"{p['name']}: {a}")
        
        print()
    
    print("=" * 60)
    print(f"Embarazos activos: {len(active_pregnancies)}")
    
    if all_alerts:
        print()
        print("🔔 RESUMEN DE ALERTAS:")
        for a in all_alerts:
            print(f"  {a}")
    else:
        print("✅ Sin alertas esta semana")

if __name__ == "__main__":
    main()
