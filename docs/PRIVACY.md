# Privacy Policy - Maschine Agent Instrument

Complete privacy & data protection statement.

---

## Overview

**Maschine Agent Instrument** is designed with privacy as a core principle.

### Core Privacy Commitments

✅ **NO data collection** — We don't collect any user data  
✅ **NO tracking** — No analytics, no telemetry, no event logging  
✅ **NO external servers** — All processing happens on your machine  
✅ **NO accounts required** — No sign-up, no login, no credentials  
✅ **NO cookies** — No tracking cookies, no authentication cookies  
✅ **GDPR compliant** — We process zero personal data  
✅ **Consumer rights** — Your EU rights are fully preserved  

---

## What Data Is Collected

### On Your Machine (Local Only)

The app stores **only**:

| Data | Storage | Purpose | Access |
|------|---------|---------|--------|
| Theme preference | localStorage | Remember light/dark choice | Your app only |
| EULA acceptance | localStorage | Show EULA once | Your app only |
| Pattern history | Memory (session) | Undo/redo | Your app only |
| Generated patterns | RAM (temporary) | Active work | Your app only |

**Retention:** Data disappears when you:
- Clear browser storage
- Uninstall the app
- Restart your computer

### Not Collected

❌ Your name  
❌ Your email  
❌ Your patterns or projects  
❌ Your Maschine expansions  
❌ Your click/interaction history  
❌ Your device information  
❌ Your location  
❌ Your IP address  
❌ **Any identifying information**

---

## Network Communication

### Where Data Goes

```
Your Computer (127.0.0.1)
    ↓
Maschine Agent Instrument App
    ↓
Local Backend Service (127.0.0.1:8765)
    ↓
Stops here — never leaves your machine
```

**Key Facts:**

- Backend **only** listens on `127.0.0.1` (localhost)
- Backend **never** accepts external connections
- Backend **never** connects to internet
- **Zero network communication** beyond localhost
- **No data transmission** to any servers

### Verification

You can verify this yourself:

```bash
# Check which network interfaces the backend binds to
lsof -i :8765
# Should show: 127.0.0.1 or localhost only

# Monitor network traffic
tcpdump -i en0 -n 'port 8765'
# Should show: zero external connections
```

---

## Data Storage

### SQLite Database

The app includes a local SQLite database with:

- **114 Maschine Expansions** (public data)
- **No user data**
- **Read-only** (you can't modify)
- **On your machine** (never uploaded)

### localStorage

Browser localStorage stores:

```javascript
{
  "eula-accepted": true,          // Boolean
  "theme": "dark",                 // String: light/dark/system
  // That's it — 2 keys total
}
```

**Size:** ~200 bytes  
**Lifetime:** Persistent (survives restart)  
**Access:** This app only (not shared with other apps)  

### Session Memory

Temporary data while app is open:

- Current pattern (deleted on close)
- Current selection (deleted on close)
- Form state (deleted on close)

---

## Third-Party Services

**None.** The app doesn't use:

❌ Google Analytics  
❌ Mixpanel  
❌ Sentry  
❌ Datadog  
❌ Firebase  
❌ AWS  
❌ Stripe  
❌ **Any analytics or tracking service**

---

## GDPR Compliance

### Your GDPR Rights

| Right | Status | Implementation |
|-------|--------|-----------------|
| **Right to access** | N/A | No personal data stored |
| **Right to deletion** | N/A | Nothing to delete |
| **Right to portability** | N/A | No account data |
| **Right to object** | N/A | No tracking to object to |
| **Right to restrict processing** | N/A | No processing of personal data |
| **Right to withdraw consent** | ✅ | Covered by EU-compliant EULA |

### GDPR Data Protection

The app **collects zero personal data**, so:

- **No data processing agreement needed**
- **No GDPR Impact Assessment needed**
- **No lawful basis analysis needed**
- **No retention schedule needed**

You have **complete data sovereignty** — 100% of your data stays on your machine.

---

## EU Consumer Protection

### Withdrawal Right

You have a **14-day right to withdraw** per EU digital services law:

- Download the app
- Use it within 14 days
- Not satisfied? Full refund (n/a — it's free)
- Delete the app

This right is **preserved in the EULA** and cannot be waived.

### Consumer Guarantees

The app includes consumer-friendly terms:

✅ Beta software warnings (clear expectations)  
✅ Limitations of liability (no responsibility for misuse)  
✅ Warranty disclaimers (clear about stability)  
✅ Right to cancel EULA (14-day withdrawal)  
✅ No binding arbitration (can use courts)  

---

## Security

### Code Security

✅ **Input validation** — All user input validated  
✅ **SQL injection protection** — SQLAlchemy ORM used  
✅ **XSS protection** — React auto-escapes output  
✅ **CSRF protection** — Not applicable (no session auth)  

### Transport Security

✅ **Localhost only** — No network exposure  
✅ **No TLS needed** — 127.0.0.1 is inherently private  
✅ **No authentication** — Unnecessary for local-only app  

### Data Security

✅ **No encryption needed** — Data never leaves your machine  
✅ **File permissions** — Use standard macOS permissions  
✅ **User isolation** — Each user has separate localStorage  

---

## Open Source

The app is **MIT licensed and open source**:

- Full source code available on GitHub
- Anyone can audit the code
- No hidden data collection
- Transparency is built in

**[View source code →](https://github.com/HSchreier/maschine-agent-instrument)**

---

## Cookies

**No cookies are used.**

The app does not use:

❌ Session cookies  
❌ Tracking cookies  
❌ Marketing cookies  
❌ Any cookies  

No GDPR cookie consent is needed because we don't use cookies.

---

## Third-Party Content

The app includes **only**:

- Native Instruments Maschine Expansions (public data)
- React library (UI framework)
- FastAPI (server framework)
- Other open-source libraries (see LICENSE)

**None of these** collect your data.

---

## Uninstall & Data Deletion

Uninstalling the app completely removes:

```bash
# Remove app
rm -rf ~/Applications/Maschine\ Agent\ Instrument.app

# Clear localStorage (optional)
# macOS: System Preferences → Safari → Privacy
# Or manually:
defaults delete net.privatefunction.maschine-agent-instrument
```

After uninstall: **Zero traces remain** (no cloud data, no server records).

---

## Changes to This Policy

We may update this policy if:

- The app's data practices change
- Legal requirements change
- Clarification is needed

**We will notify you** via:
- GitHub release notes
- Email (if you sign up for mailing list in Phase 2)
- In-app notification

---

## Contact

**Privacy questions?**

- Email: helmut@privatefunction.net
- GitHub: [Open an issue](https://github.com/HSchreier/maschine-agent-instrument/issues)
- Discussion: [Start a discussion](https://github.com/HSchreier/maschine-agent-instrument/discussions)

---

## Legal Documents

| Document | Purpose |
|----------|---------|
| **[EULA.md](../EULA.md)** | Full legal agreement |
| **[LICENSE](../LICENSE)** | MIT open source license |
| **[README.md](../README.md)** | Product overview |

---

## Summary

| Aspect | Status |
|--------|--------|
| **Data collection** | ❌ None |
| **Tracking** | ❌ None |
| **External transmission** | ❌ None |
| **Third-party services** | ❌ None |
| **User accounts** | ❌ None |
| **Cookies** | ❌ None |
| **Open source** | ✅ Yes |
| **GDPR compliant** | ✅ Yes |
| **EU-friendly terms** | ✅ Yes |

---

**Your privacy is respected. Your data stays on your machine. Period.**

Last updated: December 18, 2026
