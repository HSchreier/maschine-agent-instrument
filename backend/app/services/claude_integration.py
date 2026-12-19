"""Claude AI integration service for pattern generation via chat."""

import os
import json
import logging
from typing import Optional
from dataclasses import dataclass
from datetime import datetime

logger = logging.getLogger(__name__)


@dataclass
class ClaudeMessage:
    """Single message in conversation."""
    role: str  # "user" or "claude"
    content: str
    timestamp: datetime


@dataclass
class PatternGenerationRequest:
    """Request to generate pattern from Claude."""
    description: str
    style: Optional[str] = None
    bpm: Optional[int] = None
    expansion_id: Optional[str] = None


class ClaudeIntegrationService:
    """Service for integrating Claude AI with pattern generation."""

    def __init__(self):
        """Initialize Claude service."""
        self.api_key = os.getenv("ANTHROPIC_API_KEY", "")
        self.model = "claude-opus-5"  # Latest Claude model
        self.temperature = 0.7
        self.max_tokens = 1000

    async def send_message(
        self,
        conversation_history: list[ClaudeMessage],
        user_message: str,
    ) -> Optional[str]:
        """
        Send message to Claude and get response.

        Args:
            conversation_history: List of previous messages
            user_message: New message from user

        Returns:
            Claude's response or None if API unavailable
        """
        if not self.api_key:
            logger.warning("ANTHROPIC_API_KEY not set, returning mock response")
            return self._generate_mock_response(user_message)

        try:
            # Import here to avoid hard dependency
            from anthropic import Anthropic

            client = Anthropic(api_key=self.api_key)

            # Build message history for API
            messages = [
                {
                    "role": msg.role,
                    "content": msg.content,
                }
                for msg in conversation_history
            ] + [
                {
                    "role": "user",
                    "content": user_message,
                }
            ]

            # System prompt for pattern generation
            system_prompt = """You are Claude, a music production assistant helping users create drum patterns in Native Instruments Maschine.

You can help users:
- Generate drum pattern ideas (kick, snare, hi-hat, percussion)
- Suggest patterns for different styles (techno, house, minimal, etc.)
- Adjust patterns based on BPM or style
- Explain pattern concepts and tips

When a user asks to generate a pattern, respond with:
1. A brief description of what you'll create
2. Specific notes about the pattern (kick pattern, snare placement, hi-hat rhythm)
3. Ready to send it to Maschine

Keep responses concise and focused on actionable pattern advice."""

            response = client.messages.create(
                model=self.model,
                max_tokens=self.max_tokens,
                temperature=self.temperature,
                system=system_prompt,
                messages=messages,
            )

            return response.content[0].text

        except ImportError:
            logger.warning("anthropic package not installed, using mock response")
            return self._generate_mock_response(user_message)
        except Exception as e:
            logger.error(f"Error calling Claude API: {e}")
            return None

    async def generate_pattern_from_description(
        self,
        description: str,
        conversation_history: Optional[list[ClaudeMessage]] = None,
    ) -> dict:
        """
        Generate a pattern from user description via Claude.

        Args:
            description: User's pattern description
            conversation_history: Optional conversation context

        Returns:
            Dict with pattern data and Claude's explanation
        """
        if conversation_history is None:
            conversation_history = []

        # Get Claude's suggestion
        claude_response = await self.send_message(
            conversation_history,
            description,
        )

        if not claude_response:
            return {
                "success": False,
                "error": "Failed to generate pattern from Claude",
            }

        # Parse pattern data from Claude's response
        # In Phase 5D.3, we'll add more sophisticated parsing
        pattern_data = self._extract_pattern_data(description, claude_response)

        return {
            "success": True,
            "description": description,
            "claude_response": claude_response,
            "pattern": pattern_data,
        }

    def _extract_pattern_data(self, description: str, response: str) -> dict:
        """
        Extract pattern data from Claude's response.

        Returns basic pattern structure that can be sent to Maschine.
        In Phase 5D.3, this will be enhanced with better parsing.
        """
        return {
            "steps": 16,
            "tracks": 8,
            "pattern": [0] * 128,  # Placeholder
            "metadata": {
                "created_by": "Claude",
                "description": description,
                "notes": response[:200],
            },
        }

    def _generate_mock_response(self, user_message: str) -> str:
        """Generate mock Claude response for testing without API."""
        if "kick" in user_message.lower():
            return "I'll create a solid 4-on-the-floor kick pattern with punchy hits on every beat. Perfect for house and techno styles."
        elif "snare" in user_message.lower():
            return "Let's add some snappy snares on the 2 and 4, with ghost notes in between for movement."
        elif "hat" in user_message.lower():
            return "I'll program tight hi-hat rolls to build energy, switching between eighth and sixteenth notes."
        else:
            return "Great pattern idea! I'll create a variation that combines the elements you described. Ready to send to Maschine?"

    def validate_api_key(self) -> bool:
        """Check if Claude API is properly configured."""
        return bool(self.api_key)

    def get_status(self) -> dict:
        """Get service status."""
        return {
            "service": "Claude Integration",
            "configured": self.validate_api_key(),
            "model": self.model,
            "api_key_set": bool(self.api_key),
        }
