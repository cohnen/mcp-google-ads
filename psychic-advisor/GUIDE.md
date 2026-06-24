# Harmony Advisor Plugin — Setup & Operating Guide

---

## What This Plugin Does

When a visitor lands on your site, they see a small widget with three buttons: **Chat**, **WhatsApp**, and **Call**. Every session includes **3 free minutes**. After that, payment options appear automatically.

When you're away, the widget captures their phone number instead and texts both of you.

---

## Part 1 — Installation

### Step 1: Upload the Plugin

1. Log in to your WordPress admin (e.g. `yoursite.com/wp-admin`)
2. Go to **Plugins → Add New → Upload Plugin**
3. Click **Choose File**, select `psychic-advisor.zip` (or the whole `psychic-advisor` folder)
4. Click **Install Now**, then **Activate Plugin**

You'll now see **Psychic Advisor** in the left sidebar.

---

### Step 2: Configure Settings

Go to **Psychic Advisor → Settings**

Fill in each section:

#### Harmony's Contact Info

| Field | What to enter | Example |
|---|---|---|
| Harmony's Phone Number | Your mobile number in E.164 format | `+15551234567` |
| WhatsApp Link | Your WhatsApp chat link | `https://wa.me/15551234567` |
| Call Number | Same number in E.164 format | `+15551234567` |

> **E.164 format** = country code + number, no spaces or dashes. US numbers: `+1` followed by 10 digits.
>
> **WhatsApp link:** Go to wa.me, add your number like `https://wa.me/15551234567` (no + sign in this URL).

#### Twilio SMS

You need a Twilio account to send text messages. If you don't have one yet:
1. Go to [twilio.com](https://www.twilio.com) → Sign up (free trial available)
2. Get a phone number from the Twilio console
3. Copy your **Account SID** and **Auth Token** from the Twilio dashboard

| Field | Where to find it |
|---|---|
| Twilio Account SID | Twilio Console → top of dashboard (`ACxxxxxxxx…`) |
| Twilio Auth Token | Twilio Console → click "Show" next to Auth Token |
| Twilio From Number | Twilio Console → Phone Numbers → your number (E.164) |

#### Payment Links

Create payment links at your checkout provider (Stripe, Square, PayPal, etc.) and paste the URLs here:

| Package | Price | Field |
|---|---|---|
| 15 minutes | $33 | Payment Link — 15 min |
| 30 minutes | $55 | Payment Link — 30 min |
| 60 minutes | $99 | Payment Link — 60 min |

Click **Save Settings** when done.

---

### Step 3: Place the Widget on Your Site

Go to any **Page** or **Post** where you want the widget to appear.

Add this shortcode anywhere in the content:

```
[harmony_advisor]
```

That's it. The widget will show up on that page for visitors.

**Tip:** Create a dedicated page called "Book a Reading" or "Connect with Harmony" and paste the shortcode there. Then link to it from your homepage and navigation menu.

---

## Part 2 — Daily Operation

### Going Online

When you're ready to take sessions:

1. Go to **Psychic Advisor → Dashboard**
2. Click the green **Go Online** button

The widget on your site will immediately show the Chat / WhatsApp / Call buttons.

### Going Away

When you're done for the day or stepping away:

1. Go to **Psychic Advisor → Dashboard**
2. Click the orange **Go Away** button

The widget will now show the phone capture form instead of the contact buttons.

---

## Part 3 — How Each Contact Method Works

### Chat

1. Visitor clicks **Chat**
2. The 3-minute free timer starts **automatically**
3. Visitor sees a countdown on their screen
4. After 3 minutes, payment options appear on their screen
5. They choose a package and pay through your checkout link

> **Note for you:** Chat is a front-end only session for V1. The visitor sees the timer and payment prompt. You handle the actual conversation outside the plugin (e.g. a live chat widget you already have, or by calling them back).

---

### WhatsApp

1. Visitor clicks **WhatsApp**
2. Their WhatsApp opens with your number pre-loaded
3. The session is created in **Pending** status (timer NOT running yet)
4. When the real conversation actually starts, go to your **Dashboard** and click **Start Timer** on that session
5. The 3-minute timer begins from that moment
6. When time is up, click **Send Payment Link** to text them the options

> **Why manual start?** WhatsApp doesn't tell the plugin when a real conversation begins. You start the timer yourself so the 3 free minutes are accurate.

---

### Call

Same as WhatsApp:

1. Visitor clicks **Call** → their phone dialer opens with your number
2. Session created in **Pending**
3. When the call actually connects, go to **Dashboard** → **Start Timer**
4. 3-minute free window runs
5. After the call, click **Send Payment Link** via SMS

---

## Part 4 — The Dashboard Explained

Go to **Psychic Advisor → Dashboard**

### A. Availability Box
- Shows your current status: **Online** or **Away**
- Two buttons: **Go Online** / **Go Away**

### B. Active Sessions
- Sessions where the 3-minute timer is currently running
- Shows a **live countdown** for each one
- Buttons: **End Session** | **Send Payment Link**

### C. Pending Sessions
- WhatsApp and Call sessions waiting for you to start the timer
- Buttons: **Start Timer** | **End**

### D. Uncontacted Leads
- Phone numbers captured while you were Away
- Use this as your callback list

---

## Part 5 — Typical Day Workflow

```
Morning:
  1. Go to Dashboard
  2. Click Go Online
  3. Monitor Dashboard for pending sessions

During a WhatsApp/Call session:
  1. Session appears in Pending list
  2. Click Start Timer when conversation actually starts
  3. Keep an eye on the countdown
  4. When timer expires (or session ends), click Send Payment Link

End of day:
  1. Click Go Away
  2. Check Leads list for missed visitors
  3. Call/text them back
```

---

## Part 6 — Managing Leads (Away Visitors)

Go to **Psychic Advisor → Leads**

This shows everyone who left their number while you were Away.

Each row shows:
- Their phone number
- How they wanted to connect (Chat / WhatsApp / Call)
- When they submitted
- Whether they've been contacted

**Follow-up:** Call or text them. When you reach them, you can manually mark them contacted (future update will add a button for this).

**SMS they received automatically:**
> "Got your message ✨ I'll reach out as soon as I'm ready. — Harmony"

---

## Part 7 — Troubleshooting

### Widget not showing up
- Make sure the shortcode `[harmony_advisor]` is on the page
- Make sure the plugin is **Activated** under Plugins

### SMS not sending
- Check Twilio credentials in Settings — copy/paste directly from Twilio console
- Make sure your Twilio account has a positive balance (free trial has limits)
- Check that the From number is in E.164 format (`+15551234567`)

### Visitor not seeing payment buttons after 3 minutes
- The countdown runs in their browser. If they close the tab, the prompt won't appear
- Alternatively, you can **Send Payment Link** via SMS from the Dashboard as a backup

### Timer shows "Expired" immediately
- Check that your server time is correct (UTC)
- If the session was started a while ago and you're just viewing it now, that's normal — it expired while you were away

### WhatsApp link opens wrong number
- Go to Settings, double-check the **WhatsApp Link** field
- Format must be `https://wa.me/15551234567` (no + in the URL)

---

## Part 8 — Quick Reference Card

**Shortcode:** `[harmony_advisor]`

**Admin menu:** Psychic Advisor in WP sidebar

| Action | Where |
|---|---|
| Go Online / Away | Dashboard |
| Start timer (WhatsApp/Call) | Dashboard → Pending Sessions → Start Timer |
| End a session | Dashboard → Active Sessions → End |
| Send payment link via SMS | Dashboard → Active Sessions → Send Payment Link |
| View all leads | Leads page |
| Change phone/payment links | Settings |

**SMS that go out automatically:**
- When visitor leaves number while Away → confirmation text to them + alert to you
- When you click Send Payment Link → payment options text to visitor

**Timer rules:**
- Chat → starts the moment they click Chat
- WhatsApp / Call → starts when **you** click Start Timer

---

## Part 9 — What's Coming Next (Version 2)

- Full sessions history with reporting
- Mark-as-contacted button for leads
- Payment confirmation webhooks (auto-mark paid)
- Scheduled availability (set your hours in advance)
- Multi-advisor support
