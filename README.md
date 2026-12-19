# Maschine Agent Instrument

![Banner](docs/BANNER.svg)

<div align="center">

**Professional drum pattern generation for Native Instruments Maschine — now as a native macOS app.**

[![Tests](https://github.com/HSchreier/maschine-agent-instrument/actions/workflows/test.yml/badge.svg?branch=dev)](https://github.com/HSchreier/maschine-agent-instrument/actions)
[![Backend Tests](https://img.shields.io/badge/Backend%20Tests-33%2F33%20passing-brightgreen)](docs/PERFORMANCE.md)
[![Security](https://img.shields.io/badge/Security-PASSING-brightgreen)](.github/workflows/security.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[**Download v0.1.0**](https://github.com/HSchreier/maschine-agent-instrument/releases/tag/v0.1.0-beta) • [**Quick Start**](QUICKSTART.md) • [**Docs**](#-documentation) • [**Issues**](https://github.com/HSchreier/maschine-agent-instrument/issues)

</div>

---

## The Problem

Manual Maschine workflows—kit selection, sequencing, iteration—consume **1–2 hours** for what should take 10 minutes.

## The Solution

**Maschine Agent Instrument** cuts that to **~5 minutes**: One click generates a pattern, one search finds the perfect kit, one guide walks you through the next steps.

---

## ✨ What's Included

| | |
|---------|---------|
| 🎚️ **5 Pattern Styles** | Techno, House, Tech House, Minimal, D&B — all configurable 20–300 BPM |
| 📚 **114 Expansions** | Browse, search, and filter the complete official Maschine library |
| 📖 **Interactive Guides** | 6-step walkthroughs tailored to your style and kit choice |
| 💾 **Save/Load MIDI** | Export as .mid files for any DAW or import MIDI back into app |
| 💻 **Native App** | Double-click to launch. No terminal. No Docker. No browser tabs. |
| 🔐 **Privacy First** | No tracking. No data collection. GDPR compliant. All local. |
| ⚡ **Fast** | Pattern generation in <400ms. Library queries in <150ms. |

---

## 🚀 Quick Start

**→ [Read the full Quick Start Guide](QUICKSTART.md)**

### **1. Download & Install** (Easiest)

```bash
# 1. Download from:
# https://github.com/HSchreier/maschine-agent-instrument/releases/tag/v0.1.0-beta
#
# Choose either:
#   - Maschine.Agent.Instrument.zip (22.5 MB)
#   - Maschine.Agent.Instrument_0.1.0_x64.dmg (21.7 MB)

# 2a. If ZIP: Extract and double-click the app
# 2b. If DMG: Open DMG and drag app to Applications folder

# 3. Launch from Applications folder
# (First run: Right-click → Open on first launch)

# 4. Accept EULA dialog

# Done! Start generating patterns.
```

**[Detailed installation guide →](INSTALL.md)**

### **2. Build from Source**

```bash
git clone https://github.com/HSchreier/maschine-agent-instrument.git
cd maschine-agent-instrument
npm run tauri build
```

**[Full build guide →](docs/BUILD.md)**

---

## 🔴 IMPORTANT: Maschine Hardware Compatibility

**This app works standalone (pattern generation, preview, MIDI export) but requires Maschine software running to send patterns to MK3 hardware.**

| Hardware | Status | Notes |
|----------|--------|-------|
| **Maschine MK3** | ⚠️ Limited | MK3 uses proprietary CABL protocol (USB-only, NI software lock-in). Generate patterns in app, export as MIDI, then use Maschine software to load. |
| **Maschine+** | ✅ Full MIDI | Standalone controller, full MIDI support planned for Phase 2. |
| **External DAWs** | ✅ Full | Export patterns as MIDI files and import into any DAW (Ableton, Logic, FL Studio, etc.). |

**→ [Full Technical Details](docs/MIDI_INTEGRATION_SPEC.md)**

---

## 📊 Status: Beta v0.1.0

| Component | Status | Details |
|-----------|--------|---------|
| **Core Features** | ✅ 100% | 5 styles, 114 expansions, guides, preview player |
| **Export/Import** | ✅ 100% | JSON, MIDI (.mid), and text formats working |
| **Testing** | ✅ 100% | 33+ tests all passing (backend + export) |
| **Native App** | ✅ 100% | Built, signed, ready to distribute |
| **Documentation** | ✅ 100% | Complete user & developer guides |
| **MIDI Hardware** | ✅ Save/Load | Export patterns as .mid files for external workflow |
| **Direct Hardware Send** | 🔄 Phase 2 | MIDI protocols ready; Maschine+ SDK pending |
| **Windows/Linux** | 🔄 Phase 2 | macOS only for MVP |
| **ARM/M1** | 🔄 Phase 2 | Intel x86_64 only for MVP |

---

## 🎯 For Beta Testers

1. ✅ **Install** — Follow quick start above
2. ✅ **Generate** — Try all 5 pattern styles
3. ✅ **Browse** — Explore 114 Expansions
4. ✅ **Preview & Export** — Test pattern player and MIDI export
5. ✅ **Feedback** — [Report bugs or ideas](https://github.com/HSchreier/maschine-agent-instrument/issues)

**[Installation Guide →](INSTALL.md)** | **[Quick Start →](QUICKSTART.md)**

---

## 📖 Complete Documentation Map

### **Quick Links by Task**
*"I want to..."*

| Task | Time | Link |
|------|------|------|
| **Generate a drum pattern** | 5 min | [How to Generate](USER_MANUAL.md#-how-to-generate-a-pattern) |
| **Hear my pattern** | 2 min | [How to Preview](USER_MANUAL.md#-how-to-preview-your-pattern) |
| **Save & load MIDI** | 3 min | [How to Save/Load MIDI](USER_MANUAL.md#-save-load-midi) |
| **Send to Maschine** | 3 min | [How to Send to Hardware](USER_MANUAL.md#-how-to-send-to-maschine) |
| **Export for my DAW** | 2 min | [How to Export](USER_MANUAL.md#-how-to-export-patterns) |
| **Find the right expansion** | 10 min | [How to Browse](USER_MANUAL.md#-how-to-browse-expansions) |
| **Understand hardware blocker** | 5 min | [MIDI Integration Status](docs/MIDI_INTEGRATION_STATUS.md) |
| **Master all features** | 30 min | [Comprehensive How-To](docs/COMPREHENSIVE_HOW_TO_GUIDE.md) |
| **Control from Claude.app** | (Phase 5) | [MCP Remote Control](docs/MCP_REMOTE_CONTROL_CONCEPT.md) |

### **For Users: Complete Guides**

| Guide | Purpose | Read Time |
|-------|---------|-----------|
| **[Comprehensive How-To](docs/COMPREHENSIVE_HOW_TO_GUIDE.md)** | Detailed explanation of ALL features | 30 min |
| **[User Manual](USER_MANUAL.md)** | Goal-oriented "I want to do X" guide | 20 min |
| **[Library & Workflow](docs/LIBRARY_AND_WORKFLOW.md)** | Complete guide to 114 expansions | 15 min |
| **[Troubleshooting](docs/TROUBLESHOOTING.md)** | Solutions for common issues | 10 min |
| **[User Capabilities](docs/USER_CAPABILITIES.md)** | Complete feature checklist | 10 min |

### **For Developers: Architecture & Integration**

| Guide | Purpose | Read Time |
|-------|---------|-----------|
| **[Architecture](docs/ARCHITECTURE.md)** | Tech stack, system design, file structure | 20 min |
| **[API Specification](docs/API.md)** | All endpoints, contracts, examples | 15 min |
| **[Build Guide](docs/BUILD.md)** | Prerequisites, build steps, output files | 10 min |
| **[Performance](docs/PERFORMANCE.md)** | Benchmarks, optimization notes, SLOs | 10 min |
| **[Test Report](TEST_REPORT.md)** | Complete test coverage & performance | 15 min |

### **For Phase 5: MCP & Claude Integration (Upcoming)**

| Guide | Purpose | Status |
|-------|---------|--------|
| **[MCP vs MPC Summary](docs/MCP_vs_MPC_SUMMARY.md)** | Clear distinction between both concepts | ✅ Done |
| **[MCP Claude Integration](docs/MCP_CLAUDE_INTEGRATION_CONCEPT.md)** | Claude AI as app copilot | ✅ Done |
| **[MCP Remote Control](docs/MCP_REMOTE_CONTROL_CONCEPT.md)** | Claude controls app from cloud | ✅ Done |
| **[MCP UI/UX Mockups](docs/MCP_REMOTE_CONTROL_MOCKUPS.md)** | 12 mockups + design specs | ✅ Done |
| **[MPC Server Clarification](docs/MPC_SERVER_CLARIFICATION.md)** | Backend architecture explained | ✅ Done |
| **[Build Plan Phase 5](BUILD_PLAN_PHASE_5.md)** | 8-13 week implementation roadmap | ✅ Done |

### **Navigation Hubs**

| Resource | Purpose |
|----------|---------|
| **[Installation Guide](INSTALL.md)** | Download, install, troubleshooting |
| **[Architecture](docs/ARCHITECTURE.md)** | System design, file structure, tech stack |
| **[MIDI Integration](docs/MIDI_INTEGRATION_SPEC.md)** | Hardware compatibility, workflows, technical details |

---

## 📚 Documentation by Audience

### **👤 I'm a User, Getting Started**
1. [Getting Started](docs/GETTING_STARTED_MASCHINE.md) — 5-minute intro
2. [User Manual](USER_MANUAL.md) — Task-based guide
3. [Troubleshooting](docs/TROUBLESHOOTING.md) — Solutions
4. [Help Menu in App](docs/HELP_SYSTEM_UX.md) — In-app help (coming Phase 5A)

### **🎵 I'm a User, Want to Master Everything**
1. [Comprehensive How-To](docs/COMPREHENSIVE_HOW_TO_GUIDE.md) — All 7 features explained
2. [Library & Workflow](docs/LIBRARY_AND_WORKFLOW.md) — Understand 114 expansions
3. [User Capabilities](docs/USER_CAPABILITIES.md) — Complete feature checklist

### **💻 I'm a Developer, Building Integration**
1. [Architecture](docs/ARCHITECTURE.md) — System design
2. [API Specification](docs/API.md) — All endpoints
3. [Build Guide](docs/BUILD.md) — Build from source
4. [MCP Server Clarification](docs/MPC_SERVER_CLARIFICATION.md) — Backend explained

### **🏗️ I'm Building Phase 5 (Claude Integration)**
1. [Build Plan Phase 5](BUILD_PLAN_PHASE_5.md) — Complete roadmap
2. [MCP vs MPC Summary](docs/MCP_vs_MPC_SUMMARY.md) — Concept clarity
3. [MCP Claude Integration](docs/MCP_CLAUDE_INTEGRATION_CONCEPT.md) — Feature design
4. [MCP Remote Control](docs/MCP_REMOTE_CONTROL_CONCEPT.md) — Implementation guide
5. [MCP UI/UX Mockups](docs/MCP_REMOTE_CONTROL_MOCKUPS.md) — Design specs

---

## ⚡ Performance

All metrics exceed targets by 2–25×:

| Operation | Actual | Target | Status |
|-----------|--------|--------|--------|
| Pattern generation | 400ms | <2s | ✅ 5× faster |
| Library search | 150ms | <1s | ✅ 6.7× faster |
| Guide generation | 20ms | <500ms | ✅ 25× faster |
| App launch | 1.2s | <3s | ✅ 2.5× faster |

**[Full performance report →](docs/PERFORMANCE.md)**

---

## 🔐 Security & Privacy

✅ **No data collection** — We don't store or transmit user data  
✅ **No tracking** — No telemetry, no analytics  
✅ **GDPR compliant** — Full consumer protection rights preserved  
✅ **EU-compliant EULA** — 23-section legal agreement with 14-day withdrawal  
✅ **Local-only** — Backend runs on 127.0.0.1, never binds to network  
✅ **Open source** — MIT license, full code transparency  

---

## 🔴 SHOWSTOPPER: Maschine MK3 Requires Native Instruments Software

**Direct hardware control is NOT possible without the official Maschine software running.**

This is a hardware architecture limitation, not a limitation of our app:
- Maschine MK3 uses proprietary USB protocol (CABL) that only NI software understands
- No MIDI IN/OUT ports — USB only
- Cannot be bypassed without third-party driver

**What You CAN Do:**
- ✅ Generate patterns in our app
- ✅ Preview with app player
- ✅ Export as MIDI files (`💾 Save MIDI`)
- ✅ Load MIDI files back (`📂 Load MIDI`)
- ✅ Use MIDI files in any DAW
- ✅ Import MIDI into Maschine desktop software

**What You CANNOT Do (Without NI Software):**
- ❌ Control Maschine MK3 hardware directly
- ❌ Load expansions programmatically
- ❌ Send patterns without NI software running

**[Detailed explanation & future roadmap →](docs/MIDI_INTEGRATION_STATUS.md)**

---

## ⚠️ Known Limitations

**Hardware Integration (Phase 4):**
- 🔴 **Requires NI Software** - Maschine MK3 uses proprietary CABL protocol. See above.
- 🔴 **Expansion selection is MANUAL** - You must select your expansion in Maschine GUI first.
- 🔴 **VST3 not supported** - VST3 program change is broken (VST3 spec issue, not specific to Maschine). Use VST2 or AU plugin instead.
- 🟡 **~26-30ms MIDI latency** - Hardware limitation. Configure MIDI offset in Maschine if needed.
- 🟡 **Multi-channel routing requires setup** - Manual Maschine configuration needed for multi-sound playback.

**Recommended Workflow:**
1. Generate pattern in app ✅
2. Preview pattern in app player ✅
3. Export as MIDI (`💾 Save MIDI`) ✅
4. Open Maschine software & import MIDI ✅
5. Manually select expansion in Maschine GUI ⚠️
6. Send pattern to hardware ✅

**Alternative: Use Only Our App**
- Generate unlimited patterns ✅
- Load/edit previous patterns ✅
- Export variations as MIDI ✅
- Share via MIDI files ✅
- No hardware needed ✅

**[Full documentation →](docs/MIDI_INTEGRATION_STATUS.md)**

---

## 📸 Screenshots

### Desktop Application
![Desktop Screenshot](docs/screenshots/desktop.png)

### Expansions Browser
![Expansions Browser](docs/screenshots/expansions.png)

### Project Guide
![Project Guide](docs/screenshots/guide.png)

---

## 🛠️ System Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| **OS** | macOS 11.0 | macOS 12+ |
| **RAM** | 8 GB | 16 GB |
| **Disk** | 500 MB free | 1 GB free |
| **Processor** | Intel x86_64 | Intel Core i7+ |

> **Note:** ARM/M1 support planned for Phase 2.

---

## 🏗️ Tech Stack & Infrastructure

![Tech Stack](docs/TECH_STACK_BANNER.svg)

![CI/CD Pipeline](docs/CICD_PIPELINE_BANNER.svg)

![DevOps](docs/DEVOPS_BANNER.svg)

---

## 🤝 Get Involved

- **[Report a Bug](https://github.com/HSchreier/maschine-agent-instrument/issues/new?template=bug.md)** — Found something broken?
- **[Request a Feature](https://github.com/HSchreier/maschine-agent-instrument/issues/new?template=feature.md)** — Have an idea?
- **[Start a Discussion](https://github.com/HSchreier/maschine-agent-instrument/discussions)** — General feedback?
- **[View Issues](https://github.com/HSchreier/maschine-agent-instrument/issues)** — See what's being worked on

---

## 🗺️ Roadmap

### **Phase 1: MVP** ✅
- ✅ Pattern generation (5 styles)
- ✅ Expansions library (114 items)
- ✅ Project guides (6 steps)
- ✅ Native macOS app
- ✅ Full test coverage

### **Phase 4: Realistic MIDI Integration** 🔄 (Current)
- ✅ Pattern export to MIDI (.mid files)
- ✅ Pattern import from MIDI files
- ✅ Local pattern player preview (Web Audio synthesis)
- ✅ Pattern export (JSON/MIDI/text formats)
- 🔄 Direct MK3 hardware control (blocked by CABL protocol)
- ⚠️ **User-manual workflow** - Export MIDI, then use Maschine software

**[Phase 4 Details →](docs/MIDI_INTEGRATION_SPEC.md)** | **[Architecture →](docs/ARCHITECTURE.md)**

### **Phase 2: Hardware & Platforms** (Future)
- 🔄 Real Maschine hardware testing & validation
- 🔄 Windows & Linux builds
- 🔄 ARM/M1 support

### **Phase 3: Cloud & Community** (Future)
- 📋 Cloud sync for patterns
- 👥 User accounts
- 🔗 Pattern sharing

**[Full roadmap →](docs/ROADMAP.md)**

---

## 📄 License

MIT License — See [LICENSE](LICENSE) for full text.

---

## 🙏 Credits

Built with [React 19](https://react.dev) · [FastAPI](https://fastapi.tiangolo.com) · [Tauri v2](https://tauri.app) · [SQLAlchemy](https://sqlalchemy.org)

Made by [Helmut Schreier](https://privatefunction.net)

---

<div align="center">

**[Download v0.1.0 Beta](https://github.com/HSchreier/maschine-agent-instrument/releases/tag/v0.1.0-beta)** · **[View All Docs](#-documentation)** · **[Open an Issue](https://github.com/HSchreier/maschine-agent-instrument/issues)**

</div>
