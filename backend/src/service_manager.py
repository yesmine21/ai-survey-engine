"""Service manager for CRUD operations on city services."""

from pathlib import Path
import json
from datetime import datetime
from src.models import Service, ServiceCreate, ServiceUpdate, StoredFeedback, FeedbackSummary
from src.exceptions import LLMClientError


class ServiceManager:
    """Manages services with JSON file storage."""

    def __init__(self):
        self.storage_path = Path("data/input/services.json")
        # Ensure directory exists
        self.storage_path.parent.mkdir(parents=True, exist_ok=True)

    def get_all(self) -> list[Service]:
        """Load all services from JSON file."""
        try:
            if not self.storage_path.exists():
                return []
            with open(self.storage_path, 'r') as f:
                data = json.load(f)
            return [Service(**s) for s in data]
        except json.JSONDecodeError:
            return []
        except Exception as e:
            raise LLMClientError(f"Failed to load services: {e}")

    def get_by_id(self, service_id: str) -> Service:
        """Get a single service by ID."""
        services = self.get_all()
        for s in services:
            if s.id == service_id:
                return s
        raise LLMClientError(f"Service '{service_id}' not found")

    def create(self, service_data: ServiceCreate) -> Service:
        """Create a new service and save to JSON file."""
        services = self.get_all()

        # Check for duplicate ID
        for s in services:
            if s.id == service_data.id:
                raise LLMClientError(f"Service '{service_data.id}' already exists")

        # Create new service with timestamps
        now = datetime.now()
        service = Service(
            id=service_data.id,
            name=service_data.name,
            description=service_data.description,
            prompt=service_data.prompt,
            persona_ids=service_data.persona_ids,
            status="draft",
            created_at=now,
            updated_at=now,
        )

        services.append(service)
        self._save_all(services)
        return service

    def update(self, service_id: str, update_data: ServiceUpdate) -> Service:
        """Update an existing service."""
        services = self.get_all()

        for i, s in enumerate(services):
            if s.id == service_id:
                # Build updated service data
                updated_data = s.model_dump()

                # Only update fields that are provided (not None)
                if update_data.name is not None:
                    updated_data["name"] = update_data.name
                if update_data.description is not None:
                    updated_data["description"] = update_data.description
                if update_data.prompt is not None:
                    updated_data["prompt"] = update_data.prompt
                if update_data.persona_ids is not None:
                    updated_data["persona_ids"] = update_data.persona_ids
                if update_data.status is not None:
                    updated_data["status"] = update_data.status

                # Update timestamp
                updated_data["updated_at"] = datetime.now()

                # Create updated service
                updated_service = Service(**updated_data)
                services[i] = updated_service
                self._save_all(services)
                return updated_service

        raise LLMClientError(f"Service '{service_id}' not found")

    def delete(self, service_id: str) -> Service:
        """Delete a service by ID."""
        services = self.get_all()

        for i, s in enumerate(services):
            if s.id == service_id:
                deleted_service = services.pop(i)
                self._save_all(services)
                return deleted_service

        raise LLMClientError(f"Service '{service_id}' not found")

    def save_feedback(self, service_id: str, feedback: StoredFeedback) -> Service:
        """Save feedback results to a service."""
        services = self.get_all()

        for i, s in enumerate(services):
            if s.id == service_id:
                updated_data = s.model_dump()
                updated_data["last_feedback"] = feedback.model_dump()
                updated_data["updated_at"] = datetime.now()

                updated_service = Service(**updated_data)
                services[i] = updated_service
                self._save_all(services)
                return updated_service

        raise LLMClientError(f"Service '{service_id}' not found")

    def save_summary(self, service_id: str, summary: FeedbackSummary) -> Service:
        """Save a generated summary to a service's feedback."""
        services = self.get_all()

        for i, s in enumerate(services):
            if s.id == service_id:
                if not s.last_feedback:
                    raise LLMClientError(f"Service '{service_id}' has no feedback to add summary to")

                updated_data = s.model_dump()
                feedback_data = updated_data["last_feedback"]
                feedback_data["summary"] = summary.model_dump()
                updated_data["updated_at"] = datetime.now()

                updated_service = Service(**updated_data)
                services[i] = updated_service
                self._save_all(services)
                return updated_service

        raise LLMClientError(f"Service '{service_id}' not found")

    def clear_feedback(self, service_id: str) -> Service:
        """Clear all feedback from a service."""
        services = self.get_all()

        for i, s in enumerate(services):
            if s.id == service_id:
                updated_data = s.model_dump()
                updated_data["last_feedback"] = None
                updated_data["status"] = "draft"
                updated_data["updated_at"] = datetime.now()

                updated_service = Service(**updated_data)
                services[i] = updated_service
                self._save_all(services)
                return updated_service

        raise LLMClientError(f"Service '{service_id}' not found")

    def _save_all(self, services: list[Service]) -> None:
        """Save all services to JSON file."""
        try:
            # Ensure directory exists
            self.storage_path.parent.mkdir(parents=True, exist_ok=True)

            with open(self.storage_path, 'w') as f:
                # Convert datetime to ISO format for JSON serialization
                data = []
                for s in services:
                    service_dict = s.model_dump()
                    service_dict["created_at"] = s.created_at.isoformat()
                    service_dict["updated_at"] = s.updated_at.isoformat()
                    # Handle last_feedback datetime
                    if service_dict.get("last_feedback"):
                        service_dict["last_feedback"]["collected_at"] = s.last_feedback.collected_at.isoformat()
                        # Handle summary datetime if present
                        if service_dict["last_feedback"].get("summary"):
                            service_dict["last_feedback"]["summary"]["generated_at"] = (
                                s.last_feedback.summary.generated_at.isoformat()
                            )
                    data.append(service_dict)
                json.dump(data, f, indent=4)
        except Exception as e:
            raise LLMClientError(f"Failed to save services: {e}")
