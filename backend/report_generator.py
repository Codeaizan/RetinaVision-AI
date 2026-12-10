import os
import io
import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from PIL import Image

def generate_pdf_report(
    original_img_pil,
    segmented_img_pil,
    overlay_img_pil,
    vascular_metrics,
    threshold=0.5,
    patient_id="Sample Analysis",
    model_name="Attention U-Net (DRIVE Trained)",
    output_buffer=None
):
    """
    Generates an academic-grade, publication-ready PDF research analysis report.
    """
    if output_buffer is None:
        output_buffer = io.BytesIO()

    doc = SimpleDocTemplate(
        output_buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    story = []
    styles = getSampleStyleSheet()

    # Custom styles
    brand_title_style = ParagraphStyle(
        'BrandTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#0F172A')
    )

    brand_sub_style = ParagraphStyle(
        'BrandSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#0D9488')
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=10,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#334155')
    )

    meta_label = ParagraphStyle(
        'MetaLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#475569')
    )

    disclaimer_style = ParagraphStyle(
        'Disclaimer',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=8,
        leading=11,
        textColor=colors.HexColor('#64748B')
    )

    # 1. Header Banner
    header_data = [
        [
            Paragraph("<b>RetinaVision AI</b> &bull; Ophthalmic Research Platform", brand_title_style),
            Paragraph(f"<b>Report ID:</b> RV-{datetime.datetime.now().strftime('%Y%m%d-%H%M')}<br/><b>Date:</b> {datetime.datetime.now().strftime('%B %d, %Y %H:%M')}", body_style)
        ],
        [
            Paragraph("Attention U-Net Fine Retinal Vascular Segmentation & Biomarker Telemetry", brand_sub_style),
            Paragraph(f"<b>Subject:</b> {patient_id} | <b>Threshold:</b> {threshold:.2f}", body_style)
        ]
    ]

    header_table = Table(header_data, colWidths=[4.2 * inch, 3.0 * inch])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
        ('TOPPADDING', (0, 0), (-1, -1), 1),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#14B8A6'), spaceBefore=2, spaceAfter=10))

    # 2. Triple Image Comparison Panel (Original, AI Segmentation, Vessel Overlay)
    # Temporary buffer saves for reportlab
    def pil_to_rl_image(pil_img, target_width=2.3 * inch):
        buf = io.BytesIO()
        # Resize keeping aspect ratio
        w, h = pil_img.size
        aspect = h / float(w)
        target_height = target_width * aspect
        # Save compressed JPEG/PNG
        pil_img.save(buf, format='JPEG', quality=90)
        buf.seek(0)
        return RLImage(buf, width=target_width, height=target_height)

    img1 = pil_to_rl_image(original_img_pil)
    img2 = pil_to_rl_image(segmented_img_pil)
    img3 = pil_to_rl_image(overlay_img_pil)

    img_table_data = [
        [img1, img2, img3],
        [
            Paragraph("<b>Figure A:</b> Native Fundus", body_style),
            Paragraph("<b>Figure B:</b> Attention U-Net Mask", body_style),
            Paragraph("<b>Figure C:</b> Vascular Overlay", body_style)
        ]
    ]

    img_table = Table(img_table_data, colWidths=[2.4 * inch, 2.4 * inch, 2.4 * inch])
    img_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 2),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(img_table)
    story.append(Spacer(1, 10))

    # 3. Model Information & Configuration
    story.append(Paragraph("1. Neural Model Specifications", section_heading))
    model_info_data = [
        [
            Paragraph("<b>Architecture:</b>", meta_label), Paragraph(model_name, body_style),
            Paragraph("<b>Inference Resolution:</b>", meta_label), Paragraph("512 &times; 512 (Native Restored)", body_style)
        ],
        [
            Paragraph("<b>Input Channel:</b>", meta_label), Paragraph("Green Channel + CLAHE (clip=2.0)", body_style),
            Paragraph("<b>Validation Dice Score:</b>", meta_label), Paragraph("72.65% (DRIVE Benchmark)", body_style)
        ],
        [
            Paragraph("<b>Attention Gates:</b>", meta_label), Paragraph("3 Stages (Skip Enc 1, 2, 3)", body_style),
            Paragraph("<b>Active Threshold:</b>", meta_label), Paragraph(f"&tau; = {threshold:.2f}", body_style)
        ]
    ]
    model_table = Table(model_info_data, colWidths=[1.6 * inch, 2.0 * inch, 1.8 * inch, 1.8 * inch])
    model_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(model_table)
    story.append(Spacer(1, 10))

    # 4. Quantitative Vascular Biomarkers
    story.append(Paragraph("2. Extracted Retinal Vascular Biomarkers", section_heading))
    
    def fmt(val, unit="", ndigits=2):
        if val is None:
            return "N/A"
        if isinstance(val, (int, float)):
            return f"{val:.{ndigits}f} {unit}".strip()
        return str(val)

    m = vascular_metrics.get("metrics", vascular_metrics)
    metrics_data = [
        [Paragraph("<b>Biomarker Measurement</b>", meta_label), Paragraph("<b>Observed Value</b>", meta_label), Paragraph("<b>Clinical Research Significance</b>", meta_label)],
        [
            Paragraph("Vessel Density", body_style),
            Paragraph(fmt(m.get("vessel_density"), "%"), body_style),
            Paragraph("Ratio of vascular pixels within valid retinal FOV. Early indicator of capillary non-perfusion in DR and glaucomatous attenuation.", body_style)
        ],
        [
            Paragraph("Total Centerline Pixels", body_style),
            Paragraph(fmt(m.get("centerline_pixels"), "px", 0), body_style),
            Paragraph("Topological vessel length derived via morphological skeletonization.", body_style)
        ],
        [
            Paragraph("Bifurcation / Branching Points", body_style),
            Paragraph(fmt(m.get("branching_points"), "pts", 0), body_style),
            Paragraph("Vascular branching complexity; reduction is correlated with microvascular rarefaction.", body_style)
        ],
        [
            Paragraph("Mean Vessel Caliber (Width)", body_style),
            Paragraph(fmt(m.get("avg_width"), "px"), body_style),
            Paragraph("Calculated via Euclidean Distance Transform along the medial skeleton.", body_style)
        ],
        [
            Paragraph("Maximum Vessel Caliber", body_style),
            Paragraph(fmt(m.get("max_width"), "px"), body_style),
            Paragraph("Identifies principal arcade trunks versus peripheral micro-branches.", body_style)
        ],
        [
            Paragraph("Average Vascular Tortuosity", body_style),
            Paragraph(fmt(m.get("avg_tortuosity"), "", 4), body_style),
            Paragraph("Arc-chord ratio (&ge; 1.000). Elevated tortuosity signals vascular remodeling or diabetic retinopathy progression.", body_style)
        ],
        [
            Paragraph("Maximum Vascular Tortuosity", body_style),
            Paragraph(fmt(m.get("max_tortuosity"), "", 4), body_style),
            Paragraph("Peak curvature along isolated uninterrupted vessel segments.", body_style)
        ],
        [
            Paragraph("Analyzed Vessel Segments", body_style),
            Paragraph(fmt(m.get("analyzed_segments"), "segments", 0), body_style),
            Paragraph("Distinct vessel segments isolated between branching nodes.", body_style)
        ],
    ]

    metrics_table = Table(metrics_data, colWidths=[2.2 * inch, 1.4 * inch, 3.6 * inch])
    metrics_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0F172A')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F8FAFC')]),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
    ]))
    story.append(metrics_table)
    story.append(Spacer(1, 14))

    # 5. Mandatory Academic Research Disclaimer Box
    disclaimer_box_data = [
        [
            Paragraph(
                "<b>RESEARCH USE ONLY &bull; MANDATORY CLINICAL DISCLAIMER</b><br/>"
                "This report and all contained vascular biomarker extractions are generated by an academic research "
                "prototype powered by an Attention U-Net trained on the DRIVE dataset. This system is <b>not a clinically validated diagnostic device</b> "
                "and does not constitute medical advice or a definitive diagnosis for Diabetic Retinopathy, Glaucoma, or any systemic condition. "
                "Vascular morphology measurements must be interpreted strictly in an investigational research context alongside qualified clinical ophthalmic examination.",
                disclaimer_style
            )
        ]
    ]
    disclaimer_table = Table(disclaimer_box_data, colWidths=[7.2 * inch])
    disclaimer_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#FEF2F2')),
        ('BOX', (0, 0), (-1, -1), 1.0, colors.HexColor('#F87171')),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(disclaimer_table)

    doc.build(story)
    output_buffer.seek(0)
    return output_buffer
