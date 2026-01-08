"""Document processing utilities for extracting text from various file formats."""

import io
from typing import Optional
import PyPDF2
from docx import Document


class DocumentProcessorError(Exception):
    """Raised when document processing fails."""
    pass


class DocumentProcessor:
    """Utility class for extracting text and metadata from documents."""

    @staticmethod
    def extract_from_pdf(content: bytes) -> str:
        """
        Extract text content from a PDF file.

        Args:
            content: PDF file content as bytes

        Returns:
            Extracted text from all pages

        Raises:
            DocumentProcessorError: If PDF cannot be read or is corrupted
        """
        try:
            # Create a PDF reader from bytes
            pdf_file = io.BytesIO(content)
            pdf_reader = PyPDF2.PdfReader(pdf_file)

            # Check if PDF is encrypted
            if pdf_reader.is_encrypted:
                raise DocumentProcessorError("PDF is password-protected and cannot be read")

            # Extract text from all pages
            text_parts = []
            for page_num in range(len(pdf_reader.pages)):
                page = pdf_reader.pages[page_num]
                text = page.extract_text()
                if text.strip():  # Only add non-empty pages
                    text_parts.append(text)

            # Combine all pages
            full_text = "\n\n".join(text_parts)

            if not full_text.strip():
                raise DocumentProcessorError("PDF contains no extractable text (may be scanned images)")

            return full_text.strip()

        except PyPDF2.errors.PdfReadError as e:
            raise DocumentProcessorError(f"Invalid or corrupted PDF file: {str(e)}")
        except Exception as e:
            raise DocumentProcessorError(f"Failed to extract text from PDF: {str(e)}")

    @staticmethod
    def extract_from_docx(content: bytes) -> str:
        """
        Extract text content from a DOCX file.

        Args:
            content: DOCX file content as bytes

        Returns:
            Extracted text from all paragraphs

        Raises:
            DocumentProcessorError: If DOCX cannot be read or is corrupted
        """
        try:
            # Create a Document from bytes
            docx_file = io.BytesIO(content)
            doc = Document(docx_file)

            # Extract text from all paragraphs
            text_parts = []
            for paragraph in doc.paragraphs:
                text = paragraph.text.strip()
                if text:  # Only add non-empty paragraphs
                    text_parts.append(text)

            # Combine all paragraphs
            full_text = "\n\n".join(text_parts)

            if not full_text.strip():
                raise DocumentProcessorError("DOCX contains no text content")

            return full_text.strip()

        except Exception as e:
            raise DocumentProcessorError(f"Failed to extract text from DOCX: {str(e)}")

    @staticmethod
    def extract_from_txt(content: bytes) -> str:
        """
        Extract text content from a TXT file.

        Args:
            content: TXT file content as bytes

        Returns:
            Decoded text content

        Raises:
            DocumentProcessorError: If text cannot be decoded
        """
        try:
            # Try UTF-8 decoding first
            text = content.decode('utf-8')
            return text.strip()

        except UnicodeDecodeError:
            # Try other common encodings
            encodings = ['latin-1', 'iso-8859-1', 'cp1252']
            for encoding in encodings:
                try:
                    text = content.decode(encoding)
                    return text.strip()
                except UnicodeDecodeError:
                    continue

            raise DocumentProcessorError("Text file encoding not supported. Please use UTF-8.")

    @staticmethod
    def get_page_count(content: bytes) -> int:
        """
        Get the number of pages in a PDF file.

        Args:
            content: PDF file content as bytes

        Returns:
            Number of pages

        Raises:
            DocumentProcessorError: If PDF cannot be read
        """
        try:
            pdf_file = io.BytesIO(content)
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            return len(pdf_reader.pages)

        except Exception as e:
            raise DocumentProcessorError(f"Failed to count PDF pages: {str(e)}")

    @staticmethod
    def get_word_count(text: str) -> int:
        """
        Get approximate word count from text.

        Args:
            text: Text content

        Returns:
            Number of words
        """
        return len(text.split())

    @staticmethod
    def truncate_text(text: str, max_chars: int = 1000) -> str:
        """
        Truncate text to a maximum number of characters.
        Useful for previews or when sending to LLMs with token limits.

        Args:
            text: Text to truncate
            max_chars: Maximum number of characters

        Returns:
            Truncated text with ellipsis if needed
        """
        if len(text) <= max_chars:
            return text

        # Truncate and add ellipsis
        return text[:max_chars].rstrip() + "..."
