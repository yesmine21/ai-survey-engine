"""API router for city services CRUD operations."""

from fastapi import APIRouter, HTTPException
from src.models import Service, ServiceCreate, ServiceUpdate
from src.service_manager import ServiceManager

router = APIRouter()
manager = ServiceManager()


@router.get("/services")
def get_all_services():
    """Get all services."""
    try:
        return manager.get_all()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/services", status_code=201)
def create_service(service_data: ServiceCreate):
    """Create a new service."""
    try:
        return manager.create(service_data)
    except Exception as e:
        if "already exists" in str(e):
            raise HTTPException(status_code=400, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/services/{service_id}")
def get_service(service_id: str):
    """Get a service by ID."""
    try:
        return manager.get_by_id(service_id)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/services/{service_id}")
def update_service(service_id: str, update_data: ServiceUpdate):
    """Update an existing service."""
    try:
        return manager.update(service_id, update_data)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/services/{service_id}", status_code=204)
def delete_service(service_id: str):
    """Delete a service by ID."""
    try:
        manager.delete(service_id)
    except Exception as e:
        if "not found" in str(e):
            raise HTTPException(status_code=404, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))
