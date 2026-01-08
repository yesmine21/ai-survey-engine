"""Attachments API router for file upload and processing."""

import time
import random
import base64
import io
from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from PIL import Image
from src.models import Attachment, AttachmentMetadata
from src.utils import DocumentProcessor, DocumentProcessorError

router = APIRouter()


@router.post("/attachments/upload", response_model=Attachment)
async def upload_attachment(
    file: UploadFile = File(...),
    attachment_type: str = Form(...)
):
    """
    Upload and process a file attachment.

    Args:
        file: The file to upload (image or document)
        attachment_type: Type of attachment ('image' or 'document')

    Returns:
        Attachment with processed data (preview/extracted text)

    Raises:
        400: Invalid file type or corrupted file
        413: File too large (>10MB)
        500: Processing failed
    """
    # Read file content
    content = await file.read()
    file_size = len(content)

    # Validate file size (10MB limit)
    if file_size > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({file_size / (1024*1024):.1f}MB). Maximum size is 10MB."
        )

    # Validate file type based on attachment_type
    allowed_image_types = ["image/png", "image/jpeg", "image/jpg", "image/gif"]
    allowed_doc_types = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain"
    ]

    if attachment_type == "image" and file.content_type not in allowed_image_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image format. Supported: PNG, JPG, GIF"
        )
    elif attachment_type == "document" and file.content_type not in allowed_doc_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid document format. Supported: PDF, DOCX, TXT"
        )

    # Generate unique attachment ID
    attachment_id = f"att_{int(time.time())}_{random.randint(1000, 9999)}"

    # Initialize response data
    metadata = AttachmentMetadata()
    preview_url = None
    extracted_text = None

    try:
        if attachment_type == "image":
            # Process image
            image = Image.open(io.BytesIO(content))

            # Extract metadata
            metadata.width = image.width
            metadata.height = image.height

            # Generate thumbnail (200x200, maintain aspect ratio)
            thumbnail = image.copy()
            thumbnail.thumbnail((200, 200), Image.Resampling.LANCZOS)

            # Convert thumbnail to base64 JPEG
            thumb_buffer = io.BytesIO()
            # Convert RGBA to RGB if needed (for GIF/PNG with transparency)
            if thumbnail.mode in ('RGBA', 'LA', 'P'):
                # Create white background
                background = Image.new('RGB', thumbnail.size, (255, 255, 255))
                if thumbnail.mode == 'P':
                    thumbnail = thumbnail.convert('RGBA')
                background.paste(thumbnail, mask=thumbnail.split()[-1] if thumbnail.mode == 'RGBA' else None)
                thumbnail = background

            thumbnail.save(thumb_buffer, format="JPEG", quality=85)
            thumb_base64 = base64.b64encode(thumb_buffer.getvalue()).decode('utf-8')
            preview_url = f"data:image/jpeg;base64,{thumb_base64}"

        elif attachment_type == "document":
            # Process document - extract text
            processor = DocumentProcessor()

            if file.content_type == "application/pdf":
                extracted_text = processor.extract_from_pdf(content)
                metadata.page_count = processor.get_page_count(content)
                # Truncate for preview
                extracted_text = processor.truncate_text(extracted_text, max_chars=1000)

            elif file.content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                extracted_text = processor.extract_from_docx(content)
                # Truncate for preview
                extracted_text = processor.truncate_text(extracted_text, max_chars=1000)

            elif file.content_type == "text/plain":
                extracted_text = processor.extract_from_txt(content)
                # Truncate for preview
                extracted_text = processor.truncate_text(extracted_text, max_chars=1000)

        # Return processed attachment
        return Attachment(
            id=attachment_id,
            type=attachment_type,
            filename=file.filename,
            file_type=file.content_type,
            size_bytes=file_size,
            preview_url=preview_url,
            extracted_text=extracted_text,
            metadata=metadata
        )

    except DocumentProcessorError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"File processing failed: {str(e)}"
        )
