"""Tests for Claude integration service."""

import pytest
from app.services.claude_integration import ClaudeIntegrationService, ClaudeMessage
from datetime import datetime


class TestClaudeIntegrationService:
    """Test suite for ClaudeIntegrationService."""

    @pytest.fixture
    def service(self):
        """Create service instance for testing."""
        return ClaudeIntegrationService()

    def test_service_initialization(self, service):
        """Test service initializes with correct defaults."""
        assert service.model == "claude-opus-5"
        assert service.max_tokens == 1000

    def test_api_key_validation(self, service):
        """Test API key validation."""
        result = service.validate_api_key()
        assert isinstance(result, bool)

    def test_generate_mock_response_kick(self, service):
        """Test mock response generation for kick patterns."""
        response = service._generate_mock_response("Create a 4-on-floor kick")
        assert isinstance(response, str)
        assert len(response) > 0

    def test_generate_mock_response_snare(self, service):
        """Test mock response generation for snare patterns."""
        response = service._generate_mock_response("Add snare on 2 and 4")
        assert isinstance(response, str)
        assert len(response) > 0

    def test_generate_mock_response_hihat(self, service):
        """Test mock response generation for hi-hat patterns."""
        response = service._generate_mock_response("Make tight hi-hat rolls")
        assert isinstance(response, str)
        assert len(response) > 0

    def test_generate_mock_response_generic(self, service):
        """Test generic mock response for unmatched patterns."""
        response = service._generate_mock_response("Make something interesting")
        assert isinstance(response, str)
        assert len(response) > 0

    def test_get_status(self, service):
        """Test status reporting."""
        status = service.get_status()
        assert isinstance(status, dict)

    def test_claude_message_creation(self):
        """Test ClaudeMessage dataclass structure."""
        msg = ClaudeMessage(
            role="user",
            content="Test message",
            timestamp=datetime.now()
        )
        assert msg.role == "user"
        assert msg.content == "Test message"
        assert isinstance(msg.timestamp, datetime)

    def test_claude_message_claude_role(self):
        """Test ClaudeMessage with Claude role."""
        msg = ClaudeMessage(
            role="claude",
            content="Claude response",
            timestamp=datetime.now()
        )
        assert msg.role == "claude"
        assert isinstance(msg.content, str)
