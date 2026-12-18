# iOS Deployment Roadmap

**Project:** Maschine Agent Instrument (MAI)  
**Target:** iOS Companion App (Future Phase)  
**Status:** Planned for v2.0+  
**Last Updated:** December 18, 2026

---

## Overview

This document outlines the strategy for creating an iOS companion app for MAI, complementing the desktop application. The iOS app would provide remote pattern control, device management, and real-time mixer feedback.

---

## Why iOS Companion?

### Use Cases
1. **Remote Control** - Adjust patterns/mixer from iPad while device is on stage
2. **Wireless MIDI** - Send MIDI over Wi-Fi (not just USB)
3. **Multi-Touch UI** - Optimize touch interface for mobile
4. **Notifications** - Real-time device status and alerts
5. **Recording** - Quick recording sessions on the go

### Market Fit
```
Desktop App (MAI v1.0):  Primary tool for pattern creation
Mobile Companion (iOS):   Secondary tool for remote control
Synergy:                  Native Instruments ecosystem expansion
```

---

## Architecture Decision: Native vs Cross-Platform

### Option 1: Native iOS (SwiftUI) ✅ RECOMMENDED
```
Pros:
  ✅ Best performance (native code)
  ✅ Full access to iOS APIs
  ✅ App Store easy submission
  ✅ Touch optimized
  ✅ Leverages iOS hardware (gyro, accel)

Cons:
  ❌ Requires Swift development
  ❌ No code sharing with desktop app
  ❌ Separate maintenance
  ❌ Longer development time

Estimated Time: 8-12 weeks
Cost: ~$40-60K
```

### Option 2: React Native
```
Pros:
  ✅ Code reuse (React components)
  ✅ Faster development
  ✅ Both iOS + Android from one codebase

Cons:
  ❌ Performance overhead
  ❌ Limited iOS APIs access
  ❌ MIDI access requires native bridges
  ❌ Larger app size

Estimated Time: 10-14 weeks
Cost: ~$50-70K
```

### Option 3: Flutter
```
Pros:
  ✅ Fast development
  ✅ iOS + Android in one go
  ✅ Good performance

Cons:
  ❌ New language to learn (Dart)
  ❌ Limited MIDI library support
  ❌ Unfamiliar in this codebase

Estimated Time: 10-14 weeks
Cost: ~$50-70K
```

**Recommendation:** Native iOS (SwiftUI) for best quality and future extensibility.

---

## iOS App Feature Roadmap

### MVP (Phase 2a - v1.1)
```
Timeline: Q2-Q3 2027 (12-16 weeks)
Platform: iOS 15+

Features:
  ✅ Pattern Browser
     - View all generated patterns
     - Search/filter by style/tempo
     - Favorite patterns

  ✅ Pattern Details
     - Display 8×16 grid visualization
     - Show metadata (style, tempo, seed)
     - Edit basic properties

  ✅ Mixer Control
     - 8 channel faders (remote)
     - Real-time level sync
     - Channel mute/solo

  ✅ Device Discovery
     - Find connected Maschine Desktop
     - Display device status
     - Connection indicator
```

### Phase 2b (v1.2)
```
Timeline: Q4 2027 (8-12 weeks after MVP)

Features:
  ✅ Wireless MIDI
     - Send MIDI over local network
     - Pattern save to device
     - Direct pattern triggering

  ✅ Performance Mode
     - Full-screen mixer
     - Performance faders
     - Quick pattern switching (swipe)

  ✅ Recording Control
     - Start/stop recording
     - Metronome control
     - Playback transport
```

### Phase 2c (v1.3)
```
Timeline: 2028 (ongoing)

Features:
  ✅ Maschine+ Sync
     - MCP integration via iOS
     - Full feature parity with desktop
     - Cross-device sync

  ✅ Cloud Backup
     - Backup patterns to iCloud
     - Sync across devices
     - Version history

  ✅ Apple Watch
     - Mini mixer controls
     - Status at a glance
     - Quick actions
```

---

## Technical Architecture

### iOS App Stack

```
Frontend:
  Framework: SwiftUI (iOS 15+)
  Architecture: MVVM + Combine
  UI Components: Native (no third-party UI libs)
  
Networking:
  Protocol: WebSocket (real-time sync)
  Communication: JSON-RPC 2.0
  Security: TLS 1.3 + certificate pinning
  
Storage:
  Local: Core Data (pattern cache)
  Remote: CloudKit (optional)
  Sync: iCloud Drive

MIDI:
  Protocol: CoreMIDI
  Network: Bonjour service discovery
  Wireless: RTP-MIDI (iOS 11+)
```

### Desktop ↔ iOS Communication

```
Protocols:
  1. WebSocket (Primary)
     - Real-time mixer sync
     - Live device status
     - Pattern updates

  2. MIDI over Network (RTP-MIDI)
     - Pattern send to device
     - Performance input
     - Low-latency triggers

  3. REST API (Fallback)
     - Pattern retrieval
     - Configuration
     - Offline operations
```

### Message Format (JSON-RPC 2.0)

```json
{
  "jsonrpc": "2.0",
  "method": "mixer.setLevel",
  "params": {
    "channel": 0,
    "level": 100
  },
  "id": "req-123"
}
```

---

## Development Timeline

### Phase 1: Foundation (Weeks 1-4)
```
✅ Project setup (Xcode, CocoaPods)
✅ Core networking layer (WebSocket, JSON-RPC)
✅ Authentication & pairing
✅ MVVM architecture scaffolding
✅ Core Data models

Deliverable: Proof-of-concept connection
```

### Phase 2: Core Features (Weeks 5-10)
```
✅ Pattern browser UI
✅ Mixer control UI
✅ Real-time sync logic
✅ Device discovery (Bonjour)
✅ Local storage layer

Deliverable: MVP feature-complete
```

### Phase 3: Polish & Testing (Weeks 11-14)
```
✅ UI/UX refinement
✅ Performance optimization
✅ Unit & integration tests
✅ App Store compliance
✅ Beta testing (TestFlight)

Deliverable: Ready for App Store
```

### Phase 4: Submission & Launch (Weeks 15-16)
```
✅ App Store submission
✅ Review process (1-7 days typical)
✅ Launch & marketing
✅ Monitor crash logs & reviews
✅ Support setup

Deliverable: Live on App Store
```

---

## App Store Requirements

### App Store Guidelines Compliance
```
✅ Privacy Policy (required)
✅ Terms of Service (required)
✅ MIDI access disclosure
✅ Network access disclosure
✅ No prohibited content
✅ Binary analysis passed
```

### App Icon & Assets
```
Required:
  ✅ App Icon (1024×1024, PNG)
  ✅ Screenshots (5 sizes)
  ✅ Preview video (optional)
  ✅ Localizations (English minimum)

Design: Use Maschine Red (#EC3013) + dark theme
```

### Version & Build Numbers
```
Version Scheme: X.Y.Z (matches desktop app)
Build Number: Incremental (1, 2, 3, ...)

Example:
  v1.1.0 build 1 (MVP release)
  v1.1.0 build 2 (bug fix)
  v1.1.1 build 3 (patch)
  v1.2.0 build 4 (new features)
```

---

## Estimated Costs

### Development
```
Design & UX:          ~$8K
iOS Development:      ~$32K (MVP)
Backend Integration:  ~$8K
Testing & QA:         ~$8K
App Store Setup:      ~$1K (dev account)
---
Total MVP:            ~$57K
```

### Maintenance (Ongoing)
```
Per Quarter:
  Bug fixes & updates:     ~$4K
  OS compatibility:        ~$2K
  Feature requests:        ~$6K
  Support & monitoring:    ~$2K
---
Total Per Year:           ~$56K
```

### Infrastructure
```
API Server (shared):   ~$0 (shared with desktop)
CloudKit (Apple):      Free (up to 40GB)
Analytics:             ~$500/year
---
Total Infrastructure:  ~$500/year
```

---

## Marketing Strategy

### Launch Plan
```
1. Beta Program (TestFlight)
   - 1-2 weeks before launch
   - 100-500 beta testers
   - Gather feedback & testimonials

2. Launch Announcement
   - Press release to tech media
   - Social media campaign
   - In-app notification (desktop app)

3. Ongoing Growth
   - App Store optimization (ASO)
   - Review outreach
   - Community engagement
   - Feature updates quarterly
```

### Target Users
```
Primary:
  - Maschine Desktop users (existing)
  - Musicians / producers
  - Live performers

Secondary:
  - Native Instruments ecosystem users
  - iOS enthusiasts
  - Music app collectors
```

---

## Risk Mitigation

### Technical Risks
```
Risk: MIDI connection reliability
Mitigation: Extensive network testing, fallback modes

Risk: Performance on older iPhones
Mitigation: Performance profiling, OS 15+ minimum

Risk: Apple review rejection
Mitigation: Early legal review, compliance checklist
```

### Business Risks
```
Risk: Low user adoption
Mitigation: Strong product, community outreach, pricing

Risk: Maintenance burden
Mitigation: Automated testing, CI/CD pipeline

Risk: Competitive pressure
Mitigation: Unique features (MCP integration)
```

---

## Success Metrics

### KPIs
```
Downloads:          > 10,000 in year 1
Daily Active Users: > 500 by end of year 1
Rating:            > 4.5 stars (1,000+ reviews)
Retention:         > 25% 30-day retention
Crash Rate:        < 0.1%
Review Time:       < 1 week (target Apple)
```

---

## Future Enhancements (v1.4+)

```
🔮 Apple Watch app (companion)
🔮 Siri Shortcuts integration
🔮 Spatial Audio support
🔮 Vision Pro app (visionOS 2+)
🔮 iPad-specific UI (split view)
🔮 iCloud Sync (patterns across devices)
🔮 Offline mode (cached patterns)
🔮 Audio preview playback
```

---

## References

- [Apple App Store Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [SwiftUI Documentation](https://developer.apple.com/documentation/swiftui)
- [CoreMIDI Documentation](https://developer.apple.com/documentation/coremidi)
- [WebSocket Best Practices](https://tools.ietf.org/html/rfc6455)

---

## Next Steps (When Ready)

1. ✅ Approve iOS roadmap
2. ✅ Secure budget ($57K MVP)
3. ✅ Hire iOS developers (SwiftUI experts)
4. ✅ Set up Apple developer account
5. ✅ Create App Store pages (draft)
6. ✅ Begin development Phase 1
7. ✅ Establish beta testing program

---

**iOS Companion App Roadmap**  
**Ready for Implementation - Phase 2 (v1.1+)**
