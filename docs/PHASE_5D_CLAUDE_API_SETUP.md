# Phase 5D: Claude API Setup Guide

**Status:** Ready for configuration  
**Date:** 2026-12-19

---

## Overview

Phase 5D.2 enables real Claude AI integration by configuring the Anthropic API key. The backend will then use Claude to generate patterns and respond to user messages.

---

## Prerequisites

- Anthropic API account (https://console.anthropic.com)
- API key with Claude access
- Python 3.8+ (already installed)

---

## Setup Steps

### 1. Get Your API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign in or create account
3. Click "API Keys" in sidebar
4. Generate new API key
5. Copy the key (starts with `sk-ant-...`)

### 2. Install Anthropic Package

```bash
cd backend
pip install anthropic
```

Or using poetry (if used):
```bash
poetry add anthropic
```

### 3. Set Environment Variable

**Option A: Local Development (.env file)**
```bash
# Create backend/.env
ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE
```

**Option B: Shell Environment**
```bash
export ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE
```

**Option C: .env.local (recommended)**
```bash
# Create backend/.env.local (gitignored)
ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE
```

### 4. Verify Setup

```bash
# Test the endpoint
curl http://127.0.0.1:8765/api/v1/claude/status

# Should return:
# {
#   "service": "Claude Integration",
#   "configured": true,
#   "model": "claude-opus-5",
#   "api_key_set": true
# }
```

---

## How It Works

### Without API Key (Mock Mode)
```
User: "Create a 128 BPM house pattern"
     ↓
Backend: Returns mock response
     ↓
Frontend: Shows mock pattern
```

### With API Key (Real Mode)
```
User: "Create a 128 BPM house pattern"
     ↓
Backend: Calls Claude API (Anthropic)
     ↓
Claude: "I'll create a solid 4-on-the-floor kick..."
     ↓
Backend: Parses response, extracts pattern data
     ↓
Frontend: Shows real Claude response + pattern
```

---

## API Endpoints

All endpoints are at `http://127.0.0.1:8765/api/v1/claude/`

### Send Message
```bash
POST /send-message
Content-Type: application/json

{
  "message": "Create a techno pattern",
  "conversation_history": [
    {
      "role": "user",
      "content": "Hi",
      "timestamp": "2026-12-19T10:00:00"
    },
    {
      "role": "claude",
      "content": "Hi there!",
      "timestamp": "2026-12-19T10:00:05"
    }
  ]
}
```

### Generate Pattern
```bash
POST /generate-pattern
Content-Type: application/json

{
  "description": "128 BPM house with energetic kick",
  "style": "house",
  "bpm": 128,
  "expansion_id": "expansion-123"
}
```

---

## Troubleshooting

### "API key not configured"
- Check `ANTHROPIC_API_KEY` is set: `echo $ANTHROPIC_API_KEY`
- Verify key format starts with `sk-ant-`
- Restart Python backend: `python -m app.main`

### "Module 'anthropic' not found"
```bash
pip install anthropic
# Or if using poetry:
poetry add anthropic
poetry install
```

### "API rate limit exceeded"
- Anthropic has usage limits (depends on plan)
- Wait before retrying
- Check console.anthropic.com for usage stats

### "Invalid API key"
- Verify key is correct (copy-paste carefully)
- Check key hasn't been revoked
- Generate new key if needed

---

## Configuration Files

**backend/.env** (create manually)
```
ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE
LOG_LEVEL=INFO
```

**backend/.env.local** (gitignored, for local dev)
```
ANTHROPIC_API_KEY=sk-ant-YOUR_KEY_HERE
DEBUG=1
```

---

## Testing the Integration

### 1. Start Backend
```bash
cd backend
python -m app.main
# Server runs at http://127.0.0.1:8765
```

### 2. Start Frontend (in another terminal)
```bash
cd frontend
npm run dev
# App opens at http://localhost:1420
```

### 3. Test Chat
1. Click Ask Claude button (bottom-right)
2. Type: "Create a 128 BPM house pattern"
3. Send message
4. Watch Claude respond with real AI suggestions

### 4. Check Backend Logs
```bash
# If you see this in logs:
# Successfully connected to Claude API
# Then integration is working!

# If you see:
# ANTHROPIC_API_KEY not set, using mock responses
# Then no API key configured (still works with mocks)
```

---

## Next Steps

After setup:

1. **Phase 5D.2** ✅ Real Claude integration working
2. **Phase 5D.3** → Enhance pattern parsing
3. **Phase 5D.4** → Error handling & retry logic
4. **Phase 5E** → User testing
5. **Phase 5F** → Production release

---

## Security Notes

- **Never commit API key** to git (use .env.local)
- **Rotate key** if accidentally exposed
- **Monitor usage** at console.anthropic.com
- **Use environment variables**, not hardcoded values
- **Keep key private** in production

---

## Pricing

Anthropic API usage is metered:
- Check pricing at https://console.anthropic.com/settings/usage
- Current model: Claude Opus 5
- Input + output tokens counted separately
- Free tier has usage limits

---

## Support

- **Anthropic Docs:** https://docs.anthropic.com
- **Status Page:** https://status.anthropic.com
- **Email:** support@anthropic.com

---

**Last Updated:** 2026-12-19  
**Status:** Ready for Phase 5D.2 Testing
