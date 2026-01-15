"""PDF report generation for service feedback."""

from datetime import datetime
from io import BytesIO
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, KeepTogether, Frame, PageTemplate
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.platypus.flowables import Flowable

from src.models import Service, StoredFeedback, FeedbackSummary


class ColoredBox(Flowable):
    """A colored box background for content."""
    def __init__(self, width, height, color):
        Flowable.__init__(self)
        self.width = width
        self.height = height
        self.color = color

    def draw(self):
        self.canv.setFillColor(self.color)
        self.canv.rect(0, 0, self.width, self.height, fill=1, stroke=0)


class FeedbackPDFGenerator:
    """Generate PDF reports for service feedback."""

    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._setup_custom_styles()

    def _setup_custom_styles(self):
        """Create custom paragraph styles."""
        # Only add styles if they don't exist
        if 'CustomTitle' not in self.styles:
            # Title style - white text for colored background
            self.styles.add(ParagraphStyle(
                name='CustomTitle',
                parent=self.styles['Heading1'],
                fontSize=28,
                textColor=colors.white,
                spaceAfter=4,
                alignment=TA_LEFT,
                fontName='Helvetica-Bold'
            ))

        if 'CustomSubtitle' not in self.styles:
            # Subtitle style - white text for colored background
            self.styles.add(ParagraphStyle(
                name='CustomSubtitle',
                parent=self.styles['Normal'],
                fontSize=12,
                textColor=colors.HexColor('#e5e7eb'),
                spaceAfter=0,
            ))

        if 'SectionHeading' not in self.styles:
            # Section heading style with color
            self.styles.add(ParagraphStyle(
                name='SectionHeading',
                parent=self.styles['Heading2'],
                fontSize=16,
                textColor=colors.HexColor('#2563eb'),
                spaceAfter=12,
                spaceBefore=20,
                fontName='Helvetica-Bold',
                borderPadding=8,
                leftIndent=0,
            ))

        if 'SubsectionHeading' not in self.styles:
            # Subsection heading
            self.styles.add(ParagraphStyle(
                name='SubsectionHeading',
                parent=self.styles['Heading3'],
                fontSize=12,
                textColor=colors.HexColor('#1f2937'),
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
                leading=14,
            ))

        if 'BulletPoint' not in self.styles:
            # Bullet point
            self.styles.add(ParagraphStyle(
                name='BulletPoint',
                parent=self.styles['Normal'],
                fontSize=10,
                textColor=colors.HexColor('#1f2937'),
                leftIndent=15,
                spaceAfter=8,
                bulletIndent=0,
                leading=14,
            ))

        if 'BoxedText' not in self.styles:
            # Text for colored boxes
            self.styles.add(ParagraphStyle(
                name='BoxedText',
                parent=self.styles['Normal'],
                fontSize=10,
                textColor=colors.HexColor('#1f2937'),
                leftIndent=12,
                rightIndent=12,
                spaceAfter=6,
                leading=14,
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

        # Colored Header Banner
        header_table = Table(
            [[Paragraph("Munich City Services", self.styles['CustomTitle']),
              Paragraph("Feedback Report", self.styles['CustomSubtitle'])]],
            colWidths=[4 * inch, 2.5 * inch]
        )
        header_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#1e40af')),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.white),
            ('ALIGN', (0, 0), (0, 0), 'LEFT'),
            ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('LEFTPADDING', (0, 0), (-1, -1), 20),
            ('RIGHTPADDING', (0, 0), (-1, -1), 20),
            ('TOPPADDING', (0, 0), (-1, -1), 15),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 15),
        ]))
        story.append(header_table)
        story.append(Spacer(1, 0.4 * inch))

        # Service Overview
        story.append(Paragraph("📋 Service Overview", self.styles['SectionHeading']))
        story.append(Spacer(1, 0.1 * inch))

        service_data = [
            ['Service Name:', self._escape_html(service.name)],
            ['Description:', self._escape_html(service.description)],
            ['Status:', service.status.capitalize()],
            ['Report Generated:', datetime.now().strftime('%B %d, %Y at %H:%M')],
        ]

        service_table = Table(service_data, colWidths=[1.8 * inch, 4.7 * inch])
        service_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f3f4f6')),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#1f2937')),
            ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#374151')),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('LEFTPADDING', (0, 0), (-1, -1), 12),
            ('RIGHTPADDING', (0, 0), (-1, -1), 12),
            ('TOPPADDING', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db')),
        ]))
        story.append(service_table)
        story.append(Spacer(1, 0.3 * inch))

        # Feedback Question
        story.append(Paragraph("💬 Feedback Question", self.styles['SectionHeading']))
        story.append(Spacer(1, 0.05 * inch))

        # Question in a colored box
        question_table = Table([[Paragraph(
            self._escape_html(feedback.prompt),
            self.styles['BoxedText']
        )]], colWidths=[6.5 * inch])
        question_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#eff6ff')),
            ('LEFTPADDING', (0, 0), (-1, -1), 15),
            ('RIGHTPADDING', (0, 0), (-1, -1), 15),
            ('TOPPADDING', (0, 0), (-1, -1), 12),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#bfdbfe')),
        ]))
        story.append(question_table)
        story.append(Spacer(1, 0.3 * inch))

        # Feedback Statistics with colorful metrics
        story.append(Paragraph("📊 Feedback Statistics", self.styles['SectionHeading']))
        story.append(Spacer(1, 0.1 * inch))

        stats_data = [
            ['Total Personas', str(feedback.total_personas)],
            ['Successful Responses', str(feedback.successful)],
            ['Failed Responses', str(feedback.failed)],
            ['Collection Date', feedback.collected_at.strftime('%B %d, %Y at %H:%M')],
        ]

        stats_table = Table(stats_data, colWidths=[3.25 * inch, 3.25 * inch])
        stats_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, 0), colors.HexColor('#dbeafe')),
            ('BACKGROUND', (0, 1), (0, 1), colors.HexColor('#d1fae5')),
            ('BACKGROUND', (0, 2), (0, 2), colors.HexColor('#fee2e2')),
            ('BACKGROUND', (0, 3), (0, 3), colors.HexColor('#f3f4f6')),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 11),
            ('TEXTCOLOR', (0, 0), (0, 0), colors.HexColor('#1e40af')),
            ('TEXTCOLOR', (0, 1), (0, 1), colors.HexColor('#065f46')),
            ('TEXTCOLOR', (0, 2), (0, 2), colors.HexColor('#991b1b')),
            ('TEXTCOLOR', (0, 3), (0, 3), colors.HexColor('#374151')),
            ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#1f2937')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('ALIGN', (1, 0), (1, -1), 'CENTER'),
            ('LEFTPADDING', (0, 0), (-1, -1), 15),
            ('RIGHTPADDING', (0, 0), (-1, -1), 15),
            ('TOPPADDING', (0, 0), (-1, -1), 12),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db')),
        ]))
        story.append(stats_table)
        story.append(Spacer(1, 0.3 * inch))

        # AI Summary (if available)
        if summary:
            story.append(Paragraph("🤖 AI-Generated Summary", self.styles['SectionHeading']))

            summary_info = Paragraph(
                f"<i>Generated on {summary.generated_at.strftime('%B %d, %Y at %H:%M')} using {summary.model_used}</i>",
                ParagraphStyle(
                    name='SummaryInfo',
                    parent=self.styles['Normal'],
                    fontSize=9,
                    textColor=colors.HexColor('#6b7280'),
                    spaceAfter=15,
                    fontName='Helvetica-Oblique'
                )
            )
            story.append(summary_info)

            # Pain Points - Red themed
            if summary.pain_points:
                pain_header = Table([[Paragraph("<b>🔴 Pain Points</b>",
                    ParagraphStyle(name='PainHeader', parent=self.styles['Normal'],
                                 fontSize=12, textColor=colors.HexColor('#991b1b'),
                                 fontName='Helvetica-Bold'))]],
                    colWidths=[6.5 * inch])
                pain_header.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#fee2e2')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 12),
                    ('TOPPADDING', (0, 0), (-1, -1), 8),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ]))
                story.append(pain_header)

                pain_points = []
                for point in summary.pain_points:
                    pain_points.append([Paragraph(f"• {self._escape_html(point)}", self.styles['BulletPoint'])])

                pain_table = Table(pain_points, colWidths=[6.5 * inch])
                pain_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#fef2f2')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 12),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 12),
                    ('TOPPADDING', (0, 0), (-1, -1), 6),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                    ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#fecaca')),
                ]))
                story.append(pain_table)
                story.append(Spacer(1, 0.15 * inch))

            # Positive Feedback - Green themed
            if summary.positive_feedback:
                positive_header = Table([[Paragraph("<b>🟢 Positive Feedback</b>",
                    ParagraphStyle(name='PositiveHeader', parent=self.styles['Normal'],
                                 fontSize=12, textColor=colors.HexColor('#065f46'),
                                 fontName='Helvetica-Bold'))]],
                    colWidths=[6.5 * inch])
                positive_header.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#d1fae5')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 12),
                    ('TOPPADDING', (0, 0), (-1, -1), 8),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ]))
                story.append(positive_header)

                positive_points = []
                for point in summary.positive_feedback:
                    positive_points.append([Paragraph(f"• {self._escape_html(point)}", self.styles['BulletPoint'])])

                positive_table = Table(positive_points, colWidths=[6.5 * inch])
                positive_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f0fdf4')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 12),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 12),
                    ('TOPPADDING', (0, 0), (-1, -1), 6),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                    ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#86efac')),
                ]))
                story.append(positive_table)
                story.append(Spacer(1, 0.15 * inch))

            # Improvement Suggestions - Blue themed
            if summary.improvement_suggestions:
                improvement_header = Table([[Paragraph("<b>💡 Improvement Suggestions</b>",
                    ParagraphStyle(name='ImprovementHeader', parent=self.styles['Normal'],
                                 fontSize=12, textColor=colors.HexColor('#1e40af'),
                                 fontName='Helvetica-Bold'))]],
                    colWidths=[6.5 * inch])
                improvement_header.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#dbeafe')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 12),
                    ('TOPPADDING', (0, 0), (-1, -1), 8),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ]))
                story.append(improvement_header)

                improvement_points = []
                for point in summary.improvement_suggestions:
                    improvement_points.append([Paragraph(f"• {self._escape_html(point)}", self.styles['BulletPoint'])])

                improvement_table = Table(improvement_points, colWidths=[6.5 * inch])
                improvement_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#eff6ff')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 12),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 12),
                    ('TOPPADDING', (0, 0), (-1, -1), 6),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                    ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#93c5fd')),
                ]))
                story.append(improvement_table)
                story.append(Spacer(1, 0.15 * inch))

            # Key Themes - Purple themed
            if summary.key_themes:
                themes_header = Table([[Paragraph("<b>🏷️ Key Themes</b>",
                    ParagraphStyle(name='ThemesHeader', parent=self.styles['Normal'],
                                 fontSize=12, textColor=colors.HexColor('#6b21a8'),
                                 fontName='Helvetica-Bold'))]],
                    colWidths=[6.5 * inch])
                themes_header.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#e9d5ff')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 12),
                    ('TOPPADDING', (0, 0), (-1, -1), 8),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ]))
                story.append(themes_header)

                theme_points = []
                for theme in summary.key_themes:
                    theme_points.append([Paragraph(f"• {self._escape_html(theme)}", self.styles['BulletPoint'])])

                themes_table = Table(theme_points, colWidths=[6.5 * inch])
                themes_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#faf5ff')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 12),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 12),
                    ('TOPPADDING', (0, 0), (-1, -1), 6),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                    ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#d8b4fe')),
                ]))
                story.append(themes_table)
                story.append(Spacer(1, 0.2 * inch))

        # Individual Responses
        story.append(PageBreak())
        story.append(Paragraph("💭 Individual Responses", self.styles['SectionHeading']))
        story.append(Spacer(1, 0.15 * inch))

        successful_responses = [r for r in feedback.responses if not r.error]

        for idx, response in enumerate(successful_responses, 1):
            # Alternating background colors
            bg_color = colors.HexColor('#f9fafb') if idx % 2 == 0 else colors.white

            # Persona header
            persona_header = Table([[Paragraph(
                f"<b>{idx}. {self._escape_html(response.persona_name)}</b>",
                ParagraphStyle(name=f'PersonaHeader{idx}', parent=self.styles['Normal'],
                             fontSize=11, textColor=colors.HexColor('#1f2937'),
                             fontName='Helvetica-Bold')
            ), Paragraph(
                f"<i>{response.persona_id}</i>",
                ParagraphStyle(name=f'PersonaID{idx}', parent=self.styles['Normal'],
                             fontSize=9, textColor=colors.HexColor('#6b7280'),
                             fontName='Helvetica-Oblique')
            )]], colWidths=[4.5 * inch, 2 * inch])
            persona_header.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#e0e7ff')),
                ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('LEFTPADDING', (0, 0), (-1, -1), 12),
                ('RIGHTPADDING', (0, 0), (-1, -1), 12),
                ('TOPPADDING', (0, 0), (-1, -1), 8),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ]))

            # Response text
            response_table = Table([[Paragraph(
                self._escape_html(response.response),
                self.styles['BoxedText']
            )]], colWidths=[6.5 * inch])
            response_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), bg_color),
                ('LEFTPADDING', (0, 0), (-1, -1), 12),
                ('RIGHTPADDING', (0, 0), (-1, -1), 12),
                ('TOPPADDING', (0, 0), (-1, -1), 10),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
                ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#e5e7eb')),
            ]))

            # Keep persona header and response together
            story.append(KeepTogether([
                persona_header,
                response_table,
                Spacer(1, 0.15 * inch)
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
