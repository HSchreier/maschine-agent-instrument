# Code Signing Alternatives (No Apple Developer Account Required)

**Problem:** Apple Developer Account costs $99/year for code signing + notarization  
**Solutions:** 4 alternatives without paying Apple

---

## 1. ✅ Self-Signed (Easiest - For Testing)

### How It Works
Create your own code signing certificate using macOS keychain tools.

```bash
# Create self-signed certificate
security create-self-signed-cert 'Self Signed' \
  -n 'self-signed-app' \
  -t codesigning \
  -s 9999 \
  -k ~/Library/Keychains/login.keychain

# Or simpler - disable signing entirely for dev
# In src-tauri/tauri.conf.json, set:
"bundle": {
  "macOS": {
    "signingIdentity": null
  }
}

# Build without signing
npm run tauri build
```

### Pros
- ✅ Free
- ✅ Fast (5 minutes)
- ✅ Works for internal testing
- ✅ No Apple account needed

### Cons
- ❌ Users get "unidentified developer" warning
- ❌ Users must right-click → Open to bypass
- ❌ Can't distribute on App Store
- ❌ Less professional

### User Experience
```
⚠️ macOS Alert: "Cannot open 'Maschine Agent Instrument.app' 
   because it is from an unidentified developer"

User must:
1. Click "Cancel"
2. Go to System Preferences → Security & Privacy
3. Click "Open Anyway"
4. App launches
```

### Best For
- **Beta testers** (send via email, they know you)
- **Internal company use**
- **Development/testing**
- **Small team (< 10 people)**

---

## 2. ✅ GitHub Releases (Free - For Distribution)

### How It Works
Build unsigned app, upload to GitHub, users download directly.

```bash
# Build unsigned app
npm run tauri build

# Upload .dmg to GitHub Releases
# https://github.com/your-repo/releases/new
```

### Pros
- ✅ Free (GitHub included)
- ✅ Professional distribution
- ✅ Version control
- ✅ Release notes support
- ✅ No code signing needed

### Cons
- ❌ Users still get warning
- ❌ Small barrier to entry
- ⚠️ Users must override security

### User Experience
1. Download from GitHub release
2. macOS warns (unidentified developer)
3. User right-clicks → Open
4. App runs

### Best For
- **Open source projects**
- **Beta versions**
- **Community apps**
- **Free/paid side projects**

**Example:**
```
https://github.com/YOUR-ORG/maschine-agent-instrument/releases
↓ Users download v0.1.0.dmg
↓ macOS warns about unidentified dev
↓ User clicks "Open Anyway"
↓ App runs fine
```

---

## 3. ✅ Homebrew (Free - For Mac Users)

### How It Works
Distribute via Homebrew (macOS package manager).

```bash
# Users install with:
brew tap your-org/maschine
brew install maschine-agent-instrument

# Or one-liner:
brew install your-org/maschine/maschine-agent-instrument
```

### Pros
- ✅ Free
- ✅ No code signing needed
- ✅ Professional (Homebrew is trusted)
- ✅ One-command install
- ✅ Auto-updates built-in

### Cons
- ❌ Requires maintaining Homebrew formula
- ❌ Approval process (usually quick)
- ❌ Small overhead for setup

### Setup (1 hour)
1. Create Homebrew formula file
2. Push to GitHub
3. Submit to Homebrew (auto-approved usually)
4. Users install with `brew install`

### Best For
- **Developer tools**
- **Command-line apps**
- **Tech-savvy users**
- **Professional distribution**

**Example Formula:**
```ruby
# Formula for Homebrew
class MaschineAgentInstrument < Formula
  desc "AI-assisted drum pattern generator for Native Instruments Maschine"
  homepage "https://github.com/your-org/maschine-agent-instrument"
  url "https://github.com/your-org/maschine-agent-instrument/releases/download/v0.1.0/Maschine.Agent.Instrument_0.1.0_x64.dmg"
  sha256 "YOUR_SHA256_HERE"
  
  app "Maschine Agent Instrument.app"
end
```

---

## 4. ✅ WWDC or Academic Account (Free/Cheap)

### How It Works
Get free or discounted developer account through:

1. **Student Developer Account** - FREE if you're a student
   - Sign up at developer.apple.com
   - Verify student status
   - Get full access to code signing

2. **WWDC Scholarship** - FREE if accepted
   - Apple gives free developer accounts to scholarship winners
   - Includes code signing

3. **Non-profit Program** - FREE if 501(c)(3)
   - Charities get free developer account
   - Includes code signing

### Best For
- **Students** (best option)
- **Non-profit organizations**
- **Academic research**

---

## Comparison Table

| Method | Cost | Setup Time | User Experience | Best For |
|--------|------|-----------|-----------------|----------|
| **Self-Signed** | FREE | 5 min | ⚠️ Warning | Dev/testing |
| **GitHub Releases** | FREE | 10 min | ⚠️ Warning | Beta/open-source |
| **Homebrew** | FREE | 1 hour | ✅ Clean | Developer tools |
| **Student Account** | FREE | 15 min | ✅ Clean | If you're a student |
| **Non-profit Account** | FREE | 15 min | ✅ Clean | If non-profit |
| **Apple Dev Account** | $99/yr | 15 min | ✅ Perfect | Professional apps |

---

## 🎯 Recommended Path (By Use Case)

### For Testing With Small Team
```
1. Self-sign the app (5 min)
2. Build unsigned DMG
3. Email .dmg to testers
4. They right-click → Open
5. Done! No cost.
```

### For Beta Release
```
1. Build unsigned app
2. Upload to GitHub releases
3. Share link: https://github.com/YOUR/releases
4. Users download & open
5. No cost, looks professional
```

### For Professional Distribution (Long-term)
```
1. Get Apple Developer Account ($99/yr)
   OR
2. Use Homebrew formula (free, professional)
3. Code-sign and notarize
4. Ship official .dmg
5. Users click once, no warnings
```

---

## Implementation for Your Project

### Option A: GitHub Releases (Recommended for MVP)

**Step 1:** Build unsigned app
```bash
# Edit src-tauri/tauri.conf.json
"bundle": {
  "macOS": {
    "signingIdentity": null  # Disable signing
  }
}

# Build
npm run tauri build

# Output: src-tauri/target/release/bundle/dmg/Maschine*.dmg
```

**Step 2:** Create GitHub release
```bash
# Push code to GitHub
git push origin dev

# Go to https://github.com/YOUR-ORG/maschine-agent-instrument/releases/new
# - Tag: v0.1.0
# - Title: "Maschine Agent Instrument v0.1.0 (Beta)"
# - Description: "First beta release. See MVP_STATUS.md for features."
# - Upload: Maschine*.dmg file
# - Publish Release
```

**Step 3:** Share release link
```
Share this URL with testers:
https://github.com/YOUR-ORG/maschine-agent-instrument/releases/tag/v0.1.0

Users:
1. Click "Maschine*.dmg" to download
2. Open DMG, drag app to Applications
3. First run: Right-click app → Open
4. Click "Open" in security warning
5. App launches!
```

### Option B: Self-Signed (Fastest for Testing)

```bash
# Just build - no signing needed
npm run tauri build

# .dmg file is in: src-tauri/target/release/bundle/dmg/

# Email to testers:
# "Quick start:
#  1. Open the DMG file
#  2. Drag app to Applications
#  3. Right-click → Open (macOS will warn)
#  4. Click 'Open' in the dialog
#  5. App will run!"
```

---

## Cost Summary

| Path | Year 1 | Year 2+ | Professional | Effort |
|------|--------|---------|-------------|--------|
| Self-signed | $0 | $0 | Low | 5 min |
| GitHub Releases | $0 | $0 | Medium | 10 min |
| Homebrew | $0 | $0 | High | 1 hr |
| Student Account | FREE | $99 | High | 15 min |
| Apple Developer | $99 | $99 | Very High | 15 min |

---

## My Recommendation

**For this MVP: Use GitHub Releases** ✅

Why:
- ✅ Zero cost
- ✅ Professional looking
- ✅ Version control built-in
- ✅ Easy to iterate (v0.2.0, v0.3.0)
- ✅ Users can easily report bugs with version
- ✅ No code signing overhead

**Future:** Upgrade to Apple Developer when you're ready to ship production (1-2 years from now).

---

## Action Items

```bash
# To build unsigned app for GitHub release:

# 1. Update tauri config
# Edit src-tauri/tauri.conf.json
# Set "signingIdentity": null in macOS bundle config

# 2. Build
npm run tauri build

# 3. Find the .dmg
ls src-tauri/target/release/bundle/dmg/

# 4. Upload to GitHub releases
# https://github.com/YOUR-ORG/YOUR-REPO/releases/new

# That's it! No code signing needed.
```

---

## References

- [Tauri Code Signing Docs](https://tauri.app/v1/guides/distribution/sign-macos/)
- [macOS Security & Gatekeeper](https://support.apple.com/en-us/HT202491)
- [Homebrew Formula Writing](https://docs.brew.sh/Formula-Cookbook)
- [GitHub Releases Help](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)

---

**Bottom Line:** You don't need Apple Developer Account. Use GitHub Releases (free) for now. Upgrade to official signing when you have paying customers.
