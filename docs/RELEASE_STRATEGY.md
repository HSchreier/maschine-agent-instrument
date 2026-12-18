# Release Strategy & Production Deployment

**Project:** Maschine Agent Instrument (MAI)  
**Version:** 1.0.0  
**Status:** Production Ready  
**Last Updated:** December 18, 2026

---

## Overview

The MAI release strategy covers building, testing, and distributing desktop installers across macOS, Windows, and Linux platforms. The project uses Tauri v2 for cross-platform compilation and GitHub Actions for CI/CD automation.

---

## Release Channels

### Alpha (Internal Testing)
```
Frequency: Weekly builds from dev branch
Access: Internal team only
Stability: Experimental features
Testing: QA team validation
Rollout: 100% (internal)
```

### Beta (Public Testing)
```
Frequency: Bi-weekly builds
Access: Registered beta testers (GitHub releases)
Stability: Feature-complete, known bugs documented
Testing: Community feedback, automated tests
Rollout: 25% user base
```

### Production (Stable Release)
```
Frequency: Monthly releases
Access: General availability
Stability: Fully tested, production-grade
Testing: Alpha + Beta validation complete
Rollout: 100% rollout with staged deployment
```

---

## Build Process

### Local Development Build

```bash
# 1. Install dependencies
nvm use  # Load Node version from .nvmrc
npm install

# 2. Build frontend
npm run build
# Output: frontend/dist/

# 3. Build Tauri desktop app
cargo tauri build
# Output: 
#   - macOS: src-tauri/target/release/bundle/macos/
#   - Windows: src-tauri/target/release/bundle/msi/
#   - Linux: src-tauri/target/release/bundle/deb/
```

### CI/CD Build (Recommended)

```yaml
# .github/workflows/build-release.yml
name: Build Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [macos-latest, windows-latest, ubuntu-latest]
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version-file: '.nvmrc'
      - uses: actions-rs/toolchain@v1
        with:
          toolchain: stable
      
      # Build frontend
      - run: npm ci
      - run: npm run build
      
      # Build & sign Tauri app
      - uses: tauri-apps/tauri-action@v0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          tagName: ${{ github.ref }}
          releaseName: 'MAI v${{ github.ref }}'
          releaseBody: 'See changelog for details'
          releaseDraft: false
          prerelease: false
```

---

## Installer Formats

### macOS (Intel & Apple Silicon)

**Format:** .dmg (Disk Image)  
**Size:** ~150-200 MB  
**Signing:** Code signed with Developer ID  
**Notarization:** Apple notarization for Gatekeeper  

```bash
# Build script
cargo tauri build --target x86_64-apple-darwin
cargo tauri build --target aarch64-apple-darwin
```

**Installation:**
1. User downloads MAI-1.0.0.dmg
2. Opens DMG file
3. Drags app to Applications folder
4. First launch requires Apple approval (notarization)

### Windows (x64)

**Format:** .msi (Windows Installer)  
**Size:** ~120-180 MB  
**Signing:** Authenticode-signed executable  
**Features:** Add/Remove Programs integration  

```bash
# Build script
cargo tauri build --target x86_64-pc-windows-msvc
```

**Installation:**
1. User downloads MAI-1.0.0.msi
2. Runs installer (UAC prompt)
3. Selects installation directory
4. Auto-launches after install

### Linux (Debian/Ubuntu)

**Format:** .deb (Debian Package)  
**Size:** ~100-150 MB  
**Package Manager:** apt/dpkg  
**Dependencies:** libssl, libgtk-3  

```bash
# Build script
cargo tauri build --target x86_64-unknown-linux-gnu
```

**Installation:**
```bash
sudo dpkg -i mai_1.0.0_amd64.deb
# Or via app store (GNOME Software)
```

---

## Versioning Strategy

### Semantic Versioning
```
MAJOR.MINOR.PATCH-PRERELEASE+BUILD

Example: 1.2.3-beta.1+build.456

MAJOR: Breaking changes (1.0.0 → 2.0.0)
MINOR: Feature additions (1.0.0 → 1.1.0)
PATCH: Bug fixes (1.0.0 → 1.0.1)
PRERELEASE: alpha, beta, rc (1.0.0-alpha.1)
BUILD: CI build number (+build.123)
```

### Version Bumping Process
```
1. Update version in Cargo.toml:
   version = "1.0.0"

2. Update version in package.json:
   "version": "1.0.0"

3. Update CHANGELOG.md with release notes

4. Commit: git commit -m "chore: bump version to 1.0.0"

5. Tag: git tag -a v1.0.0 -m "Release version 1.0.0"

6. Push: git push origin main --tags
```

---

## Code Signing

### macOS Code Signing

```bash
# 1. Export signing certificate
# From Keychain: Certificates → Developer ID Application → Export

# 2. Configure Tauri build
# src-tauri/tauri.conf.json
{
  "build": {
    "frontendDist": "../frontend/dist",
    "devUrl": "http://localhost:1420",
    "beforeDevCommand": "npm run dev",
    "beforeBuildCommand": "npm run build"
  },
  "tauri": {
    "bundle": {
      "macOS": {
        "certificateIdentity": "Developer ID Application: Your Name (TEAMID)",
        "entitlements": null,
        "signingIdentity": null
      }
    }
  }
}

# 3. Build & sign
cargo tauri build --target universal-apple-darwin
```

### Windows Code Signing

```bash
# 1. Acquire Authenticode certificate (DigiCert, Sectigo, etc.)
# Cost: ~$300-500/year

# 2. Install certificate to Windows store
# PowerShell: Import-PfxCertificate -FilePath cert.pfx

# 3. Configure signing
cargo tauri build -c "signingIdentity=Certificate Name"
```

---

## Release Notes Template

```markdown
# MAI v1.0.0 - Official Release

**Release Date:** December 2026

## 🎉 What's New

### Features
- Three-pane responsive layout (desktop/tablet/mobile)
- Pattern generation with style/tempo/seed
- 8×16 drum pattern grid visualization
- 8-channel hardware mixer
- MIDI send to Maschine Desktop

### Improvements
- Performance optimized (75 KB gzip bundle)
- Full keyboard accessibility (WCAG 2.1 AA)
- Dark theme matching Maschine+ 2.4

## 📋 System Requirements

**macOS:**
- 10.13+ (Intel or Apple Silicon)
- 200 MB free disk space

**Windows:**
- Windows 10+ (x64)
- .NET Runtime 6.0+
- 200 MB free disk space

**Linux:**
- Ubuntu 18.04+ or Fedora 29+
- GTK 3.6+
- 200 MB free disk space

## 🚀 Download

- [macOS (Universal)](https://github.com/example/mai/releases/download/v1.0.0/MAI-1.0.0.dmg)
- [Windows (x64)](https://github.com/example/mai/releases/download/v1.0.0/MAI-1.0.0.msi)
- [Linux (deb)](https://github.com/example/mai/releases/download/v1.0.0/mai_1.0.0_amd64.deb)

## 📝 Changelog

### Added
- Initial public release
- Hardware device polling
- MIDI pattern generation

### Fixed
- None (first release)

### Known Issues
- Phase 2 MCP features not yet available
- Maschine+ 2.4 integration planned for v1.1

## 🐛 Bug Reports

Found an issue? [Report it on GitHub](https://github.com/example/mai/issues)

## 📄 License

MIT License - See LICENSE file
```

---

## Artifact Release Checklist

Before releasing to production:

```
PRE-RELEASE VALIDATION
□ All tests passing (100% coverage for new code)
□ No TypeScript errors
□ No lint errors
□ Build successful on all platforms
□ Code review approved
□ Security audit passed
□ Accessibility audit passed (WCAG 2.1 AA)
□ Performance baseline established
□ Documentation updated
□ Changelog reviewed and approved
□ Version numbers bumped correctly
□ Commits tagged with git tag vX.Y.Z
□ Release notes written

PLATFORM-SPECIFIC CHECKS
□ macOS: Signed and notarized
□ Windows: Authenticode signed
□ Linux: Package integrity verified
□ All installers tested on target OS versions
□ File permissions correct (executables have +x)
□ Dependencies bundled (no external runtime required)

POST-RELEASE
□ GitHub release created with artifacts
□ Release notes published
□ Users notified (email, in-app)
□ Monitoring enabled on test servers
□ Rollback plan documented
□ Support team briefed
```

---

## Rollback Strategy

### Immediate Rollback (First 24 hours)
```
If Critical Issue Found:

1. Halt distribution (remove from download page)
2. Delete GitHub release
3. Tag release as "yanked" in documentation
4. Publish patch/fix on dev branch
5. Create new release tag (v1.0.1)
6. Re-release with fix applied
```

### Staged Rollback (If Partial Deployment)
```
If 25% of users affected:

1. Pause further rollout
2. Collect error reports
3. Reproduce locally
4. Create fix on hotfix branch
5. Test fix locally + on test servers
6. Create v1.0.1 release
7. Resume rollout with fixed version
```

---

## Update Mechanism

### Auto-Update Configuration

```json
{
  "build": {
    "updater": {
      "active": true,
      "endpoints": ["https://releases.example.com/updates/{{target}}/{{current_version}}"],
      "dialog": true,
      "pubkey": "YOUR_PUBLIC_KEY_HERE"
    }
  }
}
```

### Update Server Requirements
- **Hosting:** AWS S3 or GitHub Releases
- **API Endpoint:** `/updates/{platform}/{version}`
- **Response Format:** JSON with newest version info
- **Signature:** ECDSA signature for security

```json
{
  "version": "1.0.1",
  "notes": "Bug fixes and improvements",
  "pub_date": "2026-12-25T00:00:00Z",
  "url": "https://releases.example.com/MAI-1.0.1.dmg",
  "signature": "dSisdjsidj...",
  "mutable": false
}
```

---

## Distribution Channels

### Primary Channels
1. **GitHub Releases** - Direct downloads, installer files
2. **Website** - mai.example.com/download (links to GitHub)
3. **Package Managers** - brew (macOS), choco (Windows), apt (Linux)

### macOS Distribution
```bash
# Homebrew cask (home-brew/casks)
brew install --cask maschine-agent-instrument

# Requires homebrew cask formula:
# Formula/maschine-agent-instrument.rb
```

### Windows Distribution
```bash
# Chocolatey
choco install maschine-agent-instrument

# Or via Microsoft Store (future)
# Requires MSIX package format
```

### Linux Distribution
```bash
# Ubuntu PPA
sudo add-apt-repository ppa:helmut/mai
sudo apt update
sudo apt install maschine-agent-instrument

# Fedora
sudo dnf copr enable helmut/mai
sudo dnf install maschine-agent-instrument
```

---

## Monitoring & Analytics

### Post-Release Monitoring

```
Metrics to Track:
✅ Installation count by platform
✅ First-launch success rate
✅ Crash reports (Sentry integration)
✅ Feature usage statistics
✅ Performance baseline (startup time, memory)
✅ User retention (opens per week)
✅ Support ticket volume
```

### Error Tracking Setup

```toml
# Cargo.toml
[dependencies]
sentry = "0.31"

# src/main.rs
fn main() {
    let _guard = sentry::init("https://examplePublicKey@o0.ingest.sentry.io/0");
    // App code
}
```

---

## Support & Documentation

### User Documentation
- Installation guide (per platform)
- Quick start tutorial
- FAQ and troubleshooting
- Keyboard shortcuts reference
- Accessibility guide (WCAG 2.1 AA)

### Developer Documentation
- Build instructions
- Architecture overview
- API reference
- Contributing guidelines
- Code review process

### Support Channels
- GitHub Issues (bug reports)
- Discussions (feature requests)
- Email support (priority issues)
- Discord community (chat)

---

## Post-Release Process

### Week 1: Stability & Hotfixes
```
Monitor for critical issues
Publish patch releases (v1.0.1, v1.0.2) as needed
Gather user feedback
Support team availability: 24/7 on-call
```

### Week 2-4: Feedback Loop
```
Collect feature requests
Prioritize next sprint work
Begin planning v1.1 features
Publish monthly blog post on usage stats
```

### Month 2+: Long-term Maintenance
```
Regular security updates (monthly)
Feature releases (quarterly)
Major version planning (annually)
Community contribution review
```

---

## References

- [Tauri Build Documentation](https://tauri.app/en/v1/guides/building/)
- [Semantic Versioning](https://semver.org/)
- [GitHub Releases Best Practices](https://github.blog/2013-07-02-release-your-software/)
- [Sentry Error Tracking](https://sentry.io/)

---

**Next Steps:**
1. Set up GitHub Actions workflows
2. Configure code signing certificates
3. Establish test servers
4. Create distribution channels
5. Document support process
