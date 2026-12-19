#!/usr/bin/env python3
"""Test script for Claude integration."""

import asyncio
import os
from app.services.claude_integration import ClaudeIntegrationService, ClaudeMessage
from datetime import datetime


async def test_claude_integration():
    """Test the Claude integration service."""
    service = ClaudeIntegrationService()

    print("=" * 60)
    print("Claude Integration Test")
    print("=" * 60)

    # Check status
    status = service.get_status()
    print("\n📊 Service Status:")
    print(f"  Service: {status['service']}")
    print(f"  Configured: {'✅ Yes' if status['configured'] else '❌ No'}")
    print(f"  Model: {status['model']}")
    print(f"  API Key Set: {'✅ Yes' if status['api_key_set'] else '❌ No (using mock)'}")

    # Test conversation
    print("\n💬 Testing Chat Conversation:")
    print("-" * 60)

    history = []

    # First message
    user_msg1 = "Create a 128 BPM house pattern with a solid kick"
    print(f"\n👤 User: {user_msg1}")

    response1 = await service.send_message(history, user_msg1)
    if response1:
        print(f"🤖 Claude: {response1}")
        history.append(ClaudeMessage("user", user_msg1, datetime.now()))
        history.append(ClaudeMessage("claude", response1, datetime.now()))
    else:
        print("❌ Failed to get response")
        return

    # Second message
    user_msg2 = "Make the snare more crisp and add some hi-hat rolls"
    print(f"\n👤 User: {user_msg2}")

    response2 = await service.send_message(history, user_msg2)
    if response2:
        print(f"🤖 Claude: {response2}")
        history.append(ClaudeMessage("user", user_msg2, datetime.now()))
        history.append(ClaudeMessage("claude", response2, datetime.now()))
    else:
        print("❌ Failed to get response")
        return

    # Pattern generation
    print("\n🎵 Testing Pattern Generation:")
    print("-" * 60)

    description = "Minimal techno pattern, sparse and hypnotic"
    print(f"\n📝 Description: {description}")

    result = await service.generate_pattern_from_description(description, history)
    if result["success"]:
        print("✅ Pattern Generated!")
        print(f"   Claude: {result['claude_response'][:100]}...")
        print(f"   Pattern: {result['pattern']}")
    else:
        print(f"❌ Error: {result['error']}")
        return

    print("\n" + "=" * 60)
    print("✅ All tests passed!")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(test_claude_integration())
