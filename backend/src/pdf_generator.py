"""PDF report generation for service feedback."""

from datetime import datetime
from io import BytesIO
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, KeepTogether
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY

from src.models import Service, StoredFeedback, FeedbackSummary


class FeedbackPDFGenerator:
    """Generate PDF reports for service feedback."""

    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._setup_custom_styles()

    def _setup_custom_styles(self):
        """Create custom paragraph styles."""
        # Only add styles if they don't exist
        if 'CustomTitle' not in self.styles:
            # Title style
            self.styles.add(ParagraphStyle(
                name='CustomTitle',
                parent=self.styles['Heading1'],
                fontSize=24,
                textColor=colors.HexColor('#1f2937'),
                spaceAfter=6,
                alignment=TA_LEFT,
                fontName='Helvetica-Bold'
            ))

        if 'CustomSubtitle' not in self.styles:
            # Subtitle style
            self.styles.add(ParagraphStyle(
                name='CustomSubtitle',
                parent=self.styles['Normal'],
                fontSize=11,
                textColor=colors.HexColor('#6b7280'),
                spaceAfter=20,
            ))

        if 'SectionHeading' not in self.styles:
            # Section heading style
            self.styles.add(ParagraphStyle(
                name='SectionHeading',
                parent=self.styles['Heading2'],
                fontSize=16,
                textColor=colors.HexColor('#1f2937'),
                spaceAfter=10,
                spaceBefore=20,
                fontName='Helvetica-Bold'
            ))

        if 'SubsectionHeading' not in self.styles:
            # Subsection heading
            self.styles.add(ParagraphStyle(
                name='SubsectionHeading',
                parent=self.styles['Heading3'],
                fontSize=13,
                textColor=colors.HexColor('#374151'),
                spaceAfter=8,
                spaceBefore=12,
                fontName='Helvetica-Bold'
            ))

        if 'BodyText' not in self.styles:
            # Body text
            self.styles.add(ParagraphStyle(
                name='BodyText',
                parent=self.styles['Normal'],
                fontSize=10,
                textColor=colors.HexColor('#374151'),
                spaceAfter=6,
                alignment=TA_JUSTIFY,
            ))

        if 'BulletPoint' not in self.styles:
            # Bullet point
            self.styles.add(ParagraphStyle(
                name='BulletPoint',
                parent=self.styles['Normal'],
                fontSize=10,
                textColor=colors.HexColor('#374151'),
                leftIndent=20,
                spaceAfter=6,
                bulletIndent=10,
            ))

    def _escape_html(self, text: str) -> str:
        """Escape special characters for reportlab."""
        if not text:
            return ""
        return (text
                .replace('&', '&amp;')
                .replace('<', '&lt;')
                .replace('>', '&gt;'))

    def generate(
        self,
        service: Service,
        feedback: StoredFeedback,
        summary: FeedbackSummary | None
    ) -> BytesIO:
        """
        Generate a PDF report for service feedback.

        Args:
            service: The service being reported on
            feedback: The feedback data
            summary: Optional AI-generated summary

        Returns:
            BytesIO: PDF file as bytes
        """
        buffer = BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=inch,
            leftMargin=inch,
            topMargin=inch,
            bottomMargin=inch,
        )

        # Build the story (content)
        story = []

        # Header
        story.append(Paragraph("Munich City Services", self.styles['CustomTitle']))
        story.append(Paragraph("Feedback Report", self.styles['CustomSubtitle']))
        story.append(Spacer(1, 0.3 * inch))

        # Service Overview
        story.append(Paragraph("Service Overview", self.styles['SectionHeading']))

        service_data = [
            ['Service Name:', self._escape_html(service.name)],
            ['Description:', self._escape_html(service.description)],
            ['Status:', service.status.capitalize()],
            ['Report Generated:', datetime.now().strftime('%B %d, %Y at %H:%M')],
        ]

        service_table = Table(service_data, colWidths=[1.5 * inch, 4.5 * inch])
        service_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#374151')),
            ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#6b7280')),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 0),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        story.append(service_table)
        story.append(Spacer(1, 0.3 * inch))

        # Feedback Question
        story.append(Paragraph("Feedback Question", self.styles['SectionHeading']))
        story.append(Paragraph(
            self._escape_html(feedback.prompt),
            self.styles['BodyText']
        ))
        story.append(Spacer(1, 0.2 * inch))

        # Feedback Statistics
        stats_data = [
            ['Total Personas:', str(feedback.total_personas)],
            ['Successful Responses:', str(feedback.successful)],
            ['Failed Responses:', str(feedback.failed)],
            ['Collection Date:', feedback.collected_at.strftime('%B %d, %Y at %H:%M')],
        ]

        stats_table = Table(stats_data, colWidths=[1.5 * inch, 4.5 * inch])
        stats_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#374151')),
            ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#6b7280')),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 0),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        story.append(stats_table)
        story.append(Spacer(1, 0.3 * inch))

        # AI Summary (if available)
        if summary:
            story.append(Paragraph("AI-Generated Summary", self.styles['SectionHeading']))

            summary_info = Paragraph(
                f"<i>Generated on {summary.generated_at.strftime('%B %d, %Y at %H:%M')} using {summary.model_used}</i>",
                self.styles['BodyText']
            )
            story.append(summary_info)
            story.append(Spacer(1, 0.15 * inch))

            # Pain Points
            if summary.pain_points:
                story.append(Paragraph("🔴 Pain Points", self.styles['SubsectionHeading']))
                for point in summary.pain_points:
                    story.append(Paragraph(
                        f"• {self._escape_html(point)}",
                        self.styles['BulletPoint']
                    ))
                story.append(Spacer(1, 0.15 * inch))

            # Positive Feedback
            if summary.positive_feedback:
                story.append(Paragraph("🟢 Positive Feedback", self.styles['SubsectionHeading']))
                for point in summary.positive_feedback:
                    story.append(Paragraph(
                        f"• {self._escape_html(point)}",
                        self.styles['BulletPoint']
                    ))
                story.append(Spacer(1, 0.15 * inch))

            # Improvement Suggestions
            if summary.improvement_suggestions:
                story.append(Paragraph("💡 Improvement Suggestions", self.styles['SubsectionHeading']))
                for point in summary.improvement_suggestions:
                    story.append(Paragraph(
                        f"• {self._escape_html(point)}",
                        self.styles['BulletPoint']
                    ))
                story.append(Spacer(1, 0.15 * inch))

            # Key Themes
            if summary.key_themes:
                story.append(Paragraph("🏷️ Key Themes", self.styles['SubsectionHeading']))
                for theme in summary.key_themes:
                    story.append(Paragraph(
                        f"• {self._escape_html(theme)}",
                        self.styles['BulletPoint']
                    ))
                story.append(Spacer(1, 0.2 * inch))

        # Individual Responses
        story.append(PageBreak())
        story.append(Paragraph("Individual Responses", self.styles['SectionHeading']))
        story.append(Spacer(1, 0.1 * inch))

        for idx, response in enumerate(feedback.responses, 1):
            if response.error:
                continue  # Skip failed responses

            # Persona name and number
            response_header = Paragraph(
                f"<b>{idx}. {self._escape_html(response.persona_name)}</b> ({response.persona_id})",
                self.styles['SubsectionHeading']
            )

            # Response text
            response_text = Paragraph(
                self._escape_html(response.response),
                self.styles['BodyText']
            )

            # Keep persona header and response together
            story.append(KeepTogether([
                response_header,
                Spacer(1, 0.05 * inch),
                response_text,
                Spacer(1, 0.2 * inch)
            ]))

        # Footer
        story.append(Spacer(1, 0.3 * inch))
        footer_text = Paragraph(
            f"<i>Report generated by Munich City Services AI Survey Engine on {datetime.now().strftime('%B %d, %Y at %H:%M')}</i>",
            ParagraphStyle(
                name='Footer',
                parent=self.styles['Normal'],
                fontSize=8,
                textColor=colors.HexColor('#9ca3af'),
                alignment=TA_CENTER
            )
        )
        story.append(footer_text)

        # Build PDF
        doc.build(story)
        buffer.seek(0)
        return buffer
