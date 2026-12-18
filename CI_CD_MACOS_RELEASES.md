# CI/CD: Automated macOS Releases via GitHub Actions

**Leverage your existing DevOps workflows to build and release the macOS app automatically.**

---

## 🎯 How It Works

### Your Workflow
```
1. Tag a release:
   git tag v0.1.0
   git push origin v0.1.0

2. GitHub Actions triggers:
   - Existing release.yml creates the GitHub Release
   - New tauri-release.yml builds macOS app
   - Both upload artifacts automatically

3. Users can download .dmg from:
   https://github.com/YOUR-ORG/maschine-agent-instrument/releases

4. Slack notification posted
```

---

## 📋 Setup (5 minutes)

### Step 1: Disable Code Signing (No Apple Account Needed)

Edit `src-tauri/tauri.conf.json`:

```json
{
  "build": {
    "frontendDist": "../frontend/dist",
    "devUrl": "http://localhost:1420",
    "beforeDevCommand": "npm run dev",
    "beforeBuildCommand": "npm run build"
  },
  "bundle": {
    "active": true,
    "targets": ["dmg"],
    "macOS": {
      "signingIdentity": null,  // ← Add this line (disable signing)
      "entitlements": "entitlements.plist"
    }
  }
}
```

### Step 2: Create GitHub Secrets (Optional - for future signing)

Go to: `https://github.com/YOUR-ORG/YOUR-REPO/settings/secrets/actions`

Add these (optional for now, needed for code signing later):
- `TAURI_SIGNING_PRIVATE_KEY` - Leave empty for now
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` - Leave empty for now

**You can leave these blank for MVP.** They're only needed if you get a code signing cert later.

### Step 3: That's It!

The workflow file is already in place at: `.github/workflows/tauri-release.yml`

---

## 🚀 Usage

### Create a Release

```bash
# 1. Make sure everything is committed
git status
# (should be clean)

# 2. Create and push a tag
git tag v0.1.0
git push origin v0.1.0

# 3. Watch GitHub Actions
# https://github.com/YOUR-ORG/YOUR-REPO/actions

# 4. When complete, check releases
# https://github.com/YOUR-ORG/YOUR-REPO/releases/tag/v0.1.0
```

### That's it! The app automatically:
✅ Builds on macOS runner  
✅ Packages as .dmg  
✅ Uploads to GitHub release  
✅ Posts to Slack  

---

## 📦 What Gets Released

When CI/CD completes, the GitHub Release contains:

```
Release: v0.1.0
├── Maschine Agent Instrument.dmg      ← Users download this
├── Changelog                           ← Auto-generated
└── Release Notes                       ← Your description
```

Users download, double-click the .dmg, drag to Applications, done!

---

## 🔄 Existing Workflows (Already in Place)

Your repo already has:

| Workflow | Purpose | Trigger |
|----------|---------|---------|
| **release.yml** | Create GitHub release + Docker builds | Push tag `v*.*.*` |
| **ci-cd.yml** | Run tests on every push | Every push |
| **test.yml** | Unit/integration tests | Every push |
| **security.yml** | Security scanning | Every push |
| **deploy.yml** | Deploy containers | Tags or branches |
| **tauri-release.yml** | Build macOS app | Push tag `v*.*.*` |

**All work together!** When you push a tag, they all run in parallel.

---

## 📊 Release Workflow Timeline

```
You push tag v0.1.0
       ↓
[1 min] GitHub detects tag
       ↓
[Parallel builds start]
       ├─ release.yml: Create release + Docker builds (5 min)
       ├─ ci-cd.yml: Run tests (3 min)
       └─ tauri-release.yml: Build macOS app (8 min)
       ↓
[8 min total] All complete
       ↓
Release page has:
  ✅ Release notes
  ✅ Changelog
  ✅ Docker images pushed
  ✅ macOS .dmg uploaded
  ✅ Slack notification sent
```

---

## 🎯 Practical Example

### Release v0.1.0-beta

```bash
# Step 1: Make final commit
git add .
git commit -m "Beta ready for testing"

# Step 2: Create tag
git tag v0.1.0-beta
git push origin v0.1.0-beta

# Step 3: Watch actions (optional)
# https://github.com/YOUR-ORG/maschine-agent-instrument/actions

# Step 4: Check release when done (2-3 min)
# https://github.com/YOUR-ORG/maschine-agent-instrument/releases/tag/v0.1.0-beta

# Step 5: Share with testers
# "Download .dmg from: https://github.com/YOUR-ORG/maschine-agent-instrument/releases"
```

---

## 💡 Release Notes Template

When creating a tag, write good release notes:

```markdown
# Maschine Agent Instrument v0.1.0 (Beta)

## 🎉 What's New
- Pattern generation with 5 styles (Techno, House, Tech House, Minimal, DNB)
- Browse 114 Maschine expansions with search & filtering
- Interactive 6-step project guides
- Light/dark theme support
- Responsive design for desktop, tablet, mobile

## 📊 Beta Status
- ✅ All core features implemented and tested
- ✅ 20/20 integration tests passing
- ⚠️ Not tested with actual Maschine hardware
- ℹ️ This is beta software - feedback welcome!

## 🐛 Known Issues
- MIDI hardware testing pending (see docs for simulation)
- Some keyboard shortcuts not yet visually tested

## 🚀 Installation
1. Download `Maschine Agent Instrument.dmg`
2. Open DMG, drag app to Applications
3. First run: Right-click app → Open (macOS security)
4. App launches!

## 💬 Feedback
Report bugs: https://github.com/YOUR-ORG/maschine-agent-instrument/issues

## 📦 Included
- Native macOS app
- Backend sidecar (auto-starts)
- 114 expansion library
- Project guide generator

---

**Version:** v0.1.0  
**Release Date:** 2026-12-18  
**Status:** Beta - Testing Welcome
```

---

## ⚙️ What the Workflow Does

The `tauri-release.yml` workflow:

1. **Triggers** on any tag push (`v*.*.*`)
2. **Checks out** your code
3. **Sets up Node 18** (via cache for speed)
4. **Sets up Rust** (required for Tauri)
5. **Installs dependencies** (frontend + backend)
6. **Builds Tauri app** (creates .dmg)
7. **Uploads .dmg** to GitHub release
8. **Posts to Slack** notification

**Cost:** GitHub Actions are free for public repos, $0.008/min for private.

---

## 🔐 Secrets (For Later - Not Needed Yet)

If you later get code signing:

```bash
# Generate signing key (one-time)
npm run tauri signer generate -- --write-keys

# Add to GitHub secrets:
TAURI_SIGNING_PRIVATE_KEY=<your-private-key>
TAURI_SIGNING_PRIVATE_KEY_PASSWORD=<your-password>
```

The workflow already references these, so no changes needed. Just set them when ready.

---

## 📈 Versioning Strategy

Recommended tag format:

```
v0.1.0        First beta
v0.1.1        Beta bug fix
v0.2.0        Feature release
v1.0.0        Production ready
v1.0.1        Production patch
```

Each tag automatically creates a release with:
- Changelog (auto-generated from commits)
- .dmg file
- Docker images
- Slack notification

---

## ✅ Checklist for Release

```bash
# Before pushing a tag:

[ ] Code committed and pushed
[ ] All tests passing locally
[ ] VERSION updated in Cargo.toml
[ ] Release notes prepared
[ ] Updated MVP_STATUS.md or similar
[ ] Ready for tag push

# Then:
git tag v0.1.0
git push origin v0.1.0

# After release:
[ ] Download .dmg and test it
[ ] Share release link with testers
[ ] Monitor for issues
[ ] Plan next version
```

---

## 🎓 Integration with Your Existing Workflows

Your workflows work together:

```
Push tag v0.1.0
    ↓
    ├─ ci-cd.yml runs tests
    ├─ release.yml creates GitHub release + Docker images
    └─ tauri-release.yml builds macOS app
    ↓
All artifacts available:
  ✅ Docker images in GHCR
  ✅ macOS .dmg in GitHub release
  ✅ Release notes auto-generated
  ✅ Slack notification sent
```

No manual work needed once you push the tag!

---

## 🚀 Next Steps

### To Ship v0.1.0-beta Today

```bash
# 1. Make sure code is clean
git status
# (should show nothing)

# 2. Tag it
git tag v0.1.0-beta

# 3. Push
git push origin v0.1.0-beta

# 4. Wait 8 minutes for CI/CD to complete

# 5. Download and verify .dmg
# https://github.com/YOUR-ORG/maschine-agent-instrument/releases/tag/v0.1.0-beta

# 6. Share with testers
# "Download from GitHub releases!"
```

**That's it. The rest is automated.**

---

## 📞 Troubleshooting

### "Build failed in CI/CD"
Check: https://github.com/YOUR-ORG/YOUR-REPO/actions

Look at the failed job logs.

### "Can't find .dmg in release"
1. Check workflow completed successfully
2. Click on the workflow run
3. Look for "Build Tauri app" step
4. If it failed, see the error message

### "Need to cancel a release"
Delete the tag:
```bash
git tag -d v0.1.0
git push origin --delete v0.1.0
```

Then create a new one when ready.

---

## 💰 Cost Analysis

| Item | Cost |
|------|------|
| GitHub Actions (public repo) | FREE |
| GitHub Actions (private, beta amount) | ~$0 (included in free tier) |
| Apple Developer Account | $0 (not needed for unsigned) |
| **Total** | **$0** |

You can ship unlimited releases for free!

---

## 🎉 You're Ready!

Your CI/CD is set up. When you tag a release:

1. ✅ GitHub Release created automatically
2. ✅ Changelog generated automatically
3. ✅ macOS app built automatically
4. ✅ .dmg uploaded automatically
5. ✅ Slack notification sent automatically
6. ✅ Docker images pushed automatically

**All you do:** `git tag v0.1.0 && git push origin v0.1.0`

**Everything else happens automatically.** 🚀

---

## 📚 Reference

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Tauri GitHub Actions Example](https://tauri.app/v1/guides/distribution/sign-macos/)
- [softprops/action-gh-release](https://github.com/softprops/action-gh-release)
- [Your Release Workflow](../../.github/workflows/release.yml)
- [Your Tauri Release Workflow](../../.github/workflows/tauri-release.yml)
