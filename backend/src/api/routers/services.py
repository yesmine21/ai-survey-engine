"""API router for city services CRUD operations."""

import csv
import io
from typing import List
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from src.models import Service, ServiceCreate, ServiceUpdate
from src.service_manager import ServiceManager
from src.persona_manager import PersonaManager

router = APIRouter()
manager = ServiceManager()
persona_manager = PersonaManager()


class ImportResult(BaseModel):
    """Result of importing services."""
    imported: int
    skipped: int
    errors: List[str]
    services: List[Service]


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


@router.post("/services/import", response_model=ImportResult)
async def import_services_csv(file: UploadFile = File(...)):
    """
    Import services from a CSV file.

    Expected CSV format:
    Service Name,Description,Prompt

    All personas are automatically assigned to imported services.
    All services are imported with 'draft' status.
    """
    try:
        # Read CSV file
        contents = await file.read()
        csv_text = contents.decode('utf-8')

        # Parse CSV
        csv_reader = csv.DictReader(io.StringIO(csv_text))

        # Get all personas to assign by default
        all_personas = persona_manager.get_all()
        all_persona_ids = [p.id for p in all_personas]

        imported_services = []
        errors = []
        skipped = 0

        for row_num, row in enumerate(csv_reader, start=2):  # Start at 2 (header is row 1)
            try:
                # Extract and validate required fields
                name = row.get('Service Name', '').strip()
                description = row.get('Description', '').strip()
                prompt = row.get('Prompt', '').strip()

                if not name:
                    errors.append(f"Row {row_num}: Missing 'Service Name'")
                    skipped += 1
                    continue

                if not description:
                    errors.append(f"Row {row_num}: Missing 'Description'")
                    skipped += 1
                    continue

                # Generate ID from name
                service_id = name.lower().replace(' ', '_').replace('-', '_')
                # Remove special characters
                service_id = ''.join(c for c in service_id if c.isalnum() or c == '_')

                # Check if service already exists
                try:
                    existing = manager.get_by_id(service_id)
                    errors.append(f"Row {row_num}: Service '{name}' already exists (ID: {service_id})")
                    skipped += 1
                    continue
                except:
                    pass  # Service doesn't exist, which is good

                # Create service with all personas assigned (status defaults to 'draft')
                service_data = ServiceCreate(
                    id=service_id,
                    name=name,
                    description=description,
                    prompt=prompt,
                    persona_ids=all_persona_ids
                )

                # Create the service
                service = manager.create(service_data)
                imported_services.append(service)

            except Exception as e:
                errors.append(f"Row {row_num}: {str(e)}")
                skipped += 1

        return ImportResult(
            imported=len(imported_services),
            skipped=skipped,
            errors=errors,
            services=imported_services
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")


@router.get("/services/export/csv")
def export_services_csv():
    """
    Export all services to a CSV file.

    Returns a CSV file with columns: Service Name, Description, Prompt
    """
    try:
        # Get all services
        services = manager.get_all()

        # Create CSV in memory
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=['Service Name', 'Description', 'Prompt'])
        writer.writeheader()

        for service in services:
            writer.writerow({
                'Service Name': service.name,
                'Description': service.description,
                'Prompt': service.prompt
            })

        # Return as downloadable file
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition": "attachment; filename=services_export.csv"
            }
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")
