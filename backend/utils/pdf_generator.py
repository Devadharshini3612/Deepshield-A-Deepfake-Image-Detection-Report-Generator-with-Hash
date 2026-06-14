"""
PDF Report Generator for Cybercrime Reports
"""
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib import colors
from datetime import datetime
import os

async def generate_cybercrime_report(evidence: dict) -> str:
    """
    Generate PDF cybercrime report
    
    Args:
        evidence: Evidence dictionary containing case details
        
    Returns:
        Path to generated PDF file
    """
    case_id = evidence.get("case_id")
    report_path = f"./reports/cybercrime_report_{case_id}.pdf"
    
    # Ensure reports directory exists
    os.makedirs("./reports", exist_ok=True)
    
    # Create PDF
    doc = SimpleDocTemplate(report_path, pagesize=A4)
    story = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#ff6b6b'),
        spaceAfter=30,
        alignment=1  # Center
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=16,
        textColor=colors.HexColor('#333333'),
        spaceAfter=12
    )
    
    # Title
    story.append(Paragraph("CYBERCRIME REPORT", title_style))
    story.append(Paragraph("Deepfake Image Detection", styles['Heading3']))
    story.append(Spacer(1, 0.3*inch))
    
    # Report metadata
    story.append(Paragraph("Report Information", heading_style))
    
    report_data = [
        ["Report Generated:", datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")],
        ["Case ID:", case_id],
        ["Report Type:", "Deepfake Detection & Evidence"],
        ["Status:", "CONFIRMED DEEPFAKE" if evidence.get("detection_result", {}).get("is_deepfake") else "SUSPICIOUS"]
    ]
    
    report_table = Table(report_data, colWidths=[2*inch, 4*inch])
    report_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    
    story.append(report_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Detection Results
    story.append(Paragraph("Detection Results", heading_style))
    
    detection_result = evidence.get("detection_result", {})
    
    detection_data = [
        ["Detection Status:", "DEEPFAKE DETECTED" if detection_result.get("is_deepfake") else "AUTHENTIC"],
        ["Confidence Level:", f"{detection_result.get('confidence', 0) * 100:.2f}%"],
        ["Detection Type:", detection_result.get("type", "Unknown")],
        ["Artifacts Found:", ", ".join(detection_result.get("artifacts", ["None"]))],
        ["Image Hash (SHA-256):", evidence.get("image_hash", "N/A")]
    ]
    
    detection_table = Table(detection_data, colWidths=[2*inch, 4*inch])
    detection_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#ffe6e6')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    
    story.append(detection_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Source Information
    story.append(Paragraph("Source Information", heading_style))
    
    metadata = evidence.get("metadata", {})
    
    source_data = [
        ["Platform:", "Telegram Web"],
        ["Chat Name:", metadata.get("chatName", "Unknown")],
        ["Sender:", metadata.get("sender", "Unknown")],
        ["Message Link:", metadata.get("messageLink", "N/A")],
        ["Detection Timestamp:", metadata.get("timestamp", "N/A")]
    ]
    
    source_table = Table(source_data, colWidths=[2*inch, 4*inch])
    source_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f0f0f0')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    
    story.append(source_table)
    story.append(Spacer(1, 0.3*inch))
    
    # Technical Details
    story.append(Paragraph("Technical Analysis", heading_style))
    
    details = detection_result.get("details", {})
    
    tech_data = [
        ["CNN Detection Score:", f"{details.get('cnn_score', 0) * 100:.2f}%"],
        ["Artifact Analysis Score:", f"{details.get('artifact_score', 0) * 100:.2f}%"],
        ["Face Consistency Score:", f"{details.get('face_consistency_score', 0) * 100:.2f}%"],
        ["Detection Model:", "EfficientNet-B4"],
        ["Analysis Method:", "Multi-modal AI Detection"]
    ]
    
    tech_table = Table(tech_data, colWidths=[2*inch, 4*inch])
    tech_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#e6f3ff')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    
    story.append(tech_table)
    story.append(Spacer(1, 0.5*inch))
    
    # Legal Notice
    story.append(Paragraph("Legal Notice", heading_style))
    legal_text = """
    This report has been generated by an automated AI-based deepfake detection system. 
    The evidence contained herein is intended for submission to cybercrime authorities 
    for investigation purposes. The image hash (SHA-256) serves as cryptographic proof 
    of the analyzed content. All timestamps are in UTC. This report should be submitted 
    to your local cybercrime cell or national cybercrime reporting portal.
    """
    story.append(Paragraph(legal_text, styles['Normal']))
    
    story.append(Spacer(1, 0.3*inch))
    
    # Footer
    footer_text = f"""
    <para align=center>
    <font size=8>
    Generated by Deepfake Guardian v1.0<br/>
    Report ID: {case_id}<br/>
    This is a computer-generated document and does not require a signature.
    </font>
    </para>
    """
    story.append(Paragraph(footer_text, styles['Normal']))
    
    # Build PDF
    doc.build(story)
    
    return report_path
