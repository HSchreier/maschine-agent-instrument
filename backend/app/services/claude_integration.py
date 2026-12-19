"""Claude AI integration service for pattern generation via chat."""

import os
import logging
from typing import Optional, Any
from dataclasses import dataclass, asdict
from datetime import datetime

from app.services.pattern_parser import PatternParser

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
        self.max_tokens = 1000
        self.pattern_parser = PatternParser()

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
            system_prompt = (
                "You are Claude, a music production assistant helping users "
                "create drum patterns in Native Instruments Maschine."
            )
            system_prompt += """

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
                system=system_prompt,
                messages=messages,  # type: ignore
            )

            # Extract text from response
            if response.content and len(response.content) > 0:
                content = response.content[0]
                if hasattr(content, "text"):
                    return content.text  # type: ignore
            return None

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

        Uses PatternParser to generate realistic MIDI patterns based on
        Claude's suggestions in the response.
        """
        # Parse Claude's response to determine BPM if mentioned
        bpm = self._extract_bpm(description, response)

        # Generate pattern from Claude's suggestions
        pattern_data = self.pattern_parser.parse_claude_response(
            description, response, bpm
        )

        return asdict(pattern_data)

    def _extract_bpm(self, description: str, response: str) -> int:
        """Extract BPM from description or response."""
        import re

        combined = (description + " " + response).lower()

        # Look for patterns like "120 BPM", "120bpm", etc
        match = re.search(r"(\d{2,3})\s*bpm", combined)
        if match:
            return int(match.group(1))

        # Common BPM values
        if "fast" in combined:
            return 140
        elif "slow" in combined:
            return 100
        elif "minimal" in combined:
            return 120
        elif "techno" in combined:
            return 128
        elif "house" in combined:
            return 128
        else:
            return 120

    def _generate_mock_response(self, user_message: str) -> str:
        """Generate mock Claude response for testing without API."""
        if "kick" in user_message.lower():
            return (
                "I'll create a solid 4-on-the-floor kick pattern with punchy "
                "hits on every beat. Perfect for house and techno styles."
            )
        elif "snare" in user_message.lower():
            return (
                "Let's add some snappy snares on the 2 and 4, with ghost "
                "notes in between for movement."
            )
        elif "hat" in user_message.lower():
            return (
                "I'll program tight hi-hat rolls to build energy, switching "
                "between eighth and sixteenth notes."
            )
        else:
            return (
                "Great pattern idea! I'll create a variation that combines "
                "the elements you described. Ready to send to Maschine?"
            )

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
