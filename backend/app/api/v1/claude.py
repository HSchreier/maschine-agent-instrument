"""API endpoints for Claude integration."""

import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

from app.services.claude_integration import ClaudeIntegrationService, ClaudeMessage

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1/claude", tags=["claude"])

# Initialize Claude service
claude_service = ClaudeIntegrationService()


# Request/Response models
class Message(BaseModel):
    """Chat message."""
    role: str = Field(..., description="'user' or 'claude'")
    content: str = Field(..., description="Message content")
    timestamp: Optional[str] = None


class SendMessageRequest(BaseModel):
    """Request to send message to Claude."""
    message: str = Field(..., description="User message")
    conversation_history: Optional[list[Message]] = Field(
        default=None,
        description="Previous messages in conversation",
    )


class SendMessageResponse(BaseModel):
    """Response from Claude."""
    success: bool
    response: Optional[str] = None
    error: Optional[str] = None


class GeneratePatternRequest(BaseModel):
    """Request to generate pattern from Claude."""
    description: str = Field(..., description="Pattern description")
    style: Optional[str] = Field(None, description="Pattern style")
    bpm: Optional[int] = Field(None, description="Tempo in BPM")
    expansion_id: Optional[str] = Field(None, description="Expansion to use")
    conversation_history: Optional[list[Message]] = Field(
        default=None,
        description="Conversation context",
    )


class GeneratePatternResponse(BaseModel):
    """Response with generated pattern."""
    success: bool
    description: Optional[str] = None
    claude_response: Optional[str] = None
    pattern: Optional[dict] = None
    error: Optional[str] = None


class StatusResponse(BaseModel):
    """Service status."""
    service: str
    configured: bool
    model: str
    api_key_set: bool


@router.post("/send-message", response_model=SendMessageResponse)
async def send_message(request: SendMessageRequest) -> SendMessageResponse:
    """
    Send a message to Claude and get a response.

    This is the core chat endpoint for the Ask Claude panel.
    """
    try:
        # Convert request messages to service format
        history = []
        if request.conversation_history:
            for msg in request.conversation_history:
                history.append(
                    ClaudeMessage(
                        role=msg.role,
                        content=msg.content,
                        timestamp=datetime.fromisoformat(msg.timestamp)
                        if msg.timestamp
                        else datetime.now(),
                    )
                )

        # Send message to Claude
        response = await claude_service.send_message(history, request.message)

        if response is None:
            return SendMessageResponse(
                success=False,
                error="Failed to get response from Claude API",
            )

        return SendMessageResponse(success=True, response=response)

    except Exception as e:
        logger.error(f"Error sending message: {e}")
        return SendMessageResponse(
            success=False,
            error=f"Server error: {str(e)}",
        )


@router.post("/generate-pattern", response_model=GeneratePatternResponse)
async def generate_pattern(request: GeneratePatternRequest) -> GeneratePatternResponse:
    """
    Generate a drum pattern from user description via Claude.

    Claude will suggest pattern ideas, and the response includes
    the actual pattern data ready to send to Maschine.
    """
    try:
        # Convert history
        history = []
        if request.conversation_history:
            for msg in request.conversation_history:
                history.append(
                    ClaudeMessage(
                        role=msg.role,
                        content=msg.content,
                        timestamp=datetime.fromisoformat(msg.timestamp)
                        if msg.timestamp
                        else datetime.now(),
                    )
                )

        # Generate pattern
        result = await claude_service.generate_pattern_from_description(
            request.description,
            history,
        )

        if not result["success"]:
            return GeneratePatternResponse(
                success=False,
                error=result.get("error", "Failed to generate pattern"),
            )

        return GeneratePatternResponse(
            success=True,
            description=result["description"],
            claude_response=result["claude_response"],
            pattern=result["pattern"],
        )

    except Exception as e:
        logger.error(f"Error generating pattern: {e}")
        return GeneratePatternResponse(
            success=False,
            error=f"Server error: {str(e)}",
        )


@router.get("/status", response_model=StatusResponse)
async def get_status() -> StatusResponse:
    """Get Claude integration service status."""
    try:
        status = claude_service.get_status()
        return StatusResponse(
            service=status["service"],
            configured=status["configured"],
            model=status["model"],
            api_key_set=status["api_key_set"],
        )
    except Exception as e:
        logger.error(f"Error getting status: {e}")
        raise HTTPException(status_code=500, detail="Failed to get service status")
