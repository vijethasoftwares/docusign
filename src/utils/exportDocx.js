import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from 'docx';
import { saveAs } from 'file-saver';
import { getNdaSections, getDataSupplySections, getCustomSections } from '../data/contracts';

function resolvePartText(part) {
  if (part.value) return part.value;
  if (part.placeholder) return part.placeholder;
  return part.text || '';
}

function buildTextRuns(parts) {
  const runs = [];
  for (const part of parts) {
    const raw = resolvePartText(part);
    const lines = raw.split('\n');
    lines.forEach((line, idx) => {
      if (idx > 0) {
        runs.push(new TextRun({ break: 1 }));
      }
      runs.push(
        new TextRun({
          text: line,
          font: 'Georgia',
          size: 22,
          color: part.placeholder && !part.value ? '704B10' : '1F221F',
          shading: part.placeholder && !part.value ? { fill: 'F6E7C8' } : undefined,
        })
      );
    });
  }
  return runs;
}

export async function exportContractToWord({ agreementType, formData, blank = false }) {
  const data = blank
    ? {
        legalName: '',
        vendorType: 'Individual',
        noticeEmail: '',
        fullAddress: '',
        effectiveDate: '',
        courtLocation: 'Vijayawada, Andhra Pradesh',
        regNumber: '',
        vendorSignatory: '',
        vendorCapacity: '',
        vijethaEmail: '',
        vijethaSignatory: '',
        vijethaDesignation: '',
      }
    : formData;

  const sections =
    agreementType === 'nda'
      ? getNdaSections(data)
      : agreementType === 'dataSupply'
      ? getDataSupplySections(data)
      : getCustomSections(data);

  const children = [];

  // Header banner
  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      border: {
        bottom: {
          color: 'B89446',
          space: 6,
          style: BorderStyle.SINGLE,
          size: 12,
        },
      },
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: 'VIJETHA SOFTWARES\t\tCONFIDENTIAL',
          bold: true,
          font: 'Calibri',
          size: 18,
          color: '144D39',
        }),
      ],
    })
  );

  for (const sec of sections) {
    if (sec.title) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 120, after: 200 },
          children: [
            new TextRun({
              text: sec.title,
              font: 'Georgia',
              size: 32,
              bold: true,
              color: '151815',
            }),
          ],
        })
      );
    }

    for (const block of sec.blocks) {
      if (block.type === 'h2') {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 100 },
            children: [
              new TextRun({
                text: block.text,
                font: 'Georgia',
                size: 24,
                bold: true,
                color: '151815',
              }),
            ],
          })
        );
      } else if (block.type === 'p') {
        children.push(
          new Paragraph({
            spacing: { after: 140, line: 276 },
            children: buildTextRuns(block.parts),
          })
        );
      } else if (block.type === 'signatures') {
        const leftHeading = resolvePartText(block.left.heading);
        const leftName = resolvePartText(block.left.name);
        const leftRole = resolvePartText(block.left.roleValue);
        const rightHeading = resolvePartText(block.right.heading);
        const rightName = resolvePartText(block.right.name);
        const rightRole = resolvePartText(block.right.roleValue);

        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
              insideHorizontal: { style: BorderStyle.NONE },
              insideVertical: { style: BorderStyle.NONE },
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        spacing: { after: 200 },
                        children: [new TextRun({ text: leftHeading, bold: true, font: 'Georgia', size: 22 })],
                      }),
                      new Paragraph({
                        spacing: { after: 100 },
                        children: [new TextRun({ text: 'Signature ______________________', font: 'Georgia', size: 22 })],
                      }),
                      new Paragraph({
                        spacing: { after: 80 },
                        children: [new TextRun({ text: `Name: ${leftName}`, font: 'Georgia', size: 22 })],
                      }),
                      new Paragraph({
                        spacing: { after: 80 },
                        children: [new TextRun({ text: `${block.left.roleLabel}: ${leftRole}`, font: 'Georgia', size: 22 })],
                      }),
                      new Paragraph({
                        children: [new TextRun({ text: 'Date ______________________', font: 'Georgia', size: 22 })],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        spacing: { after: 200 },
                        children: [new TextRun({ text: rightHeading, bold: true, font: 'Georgia', size: 22 })],
                      }),
                      new Paragraph({
                        spacing: { after: 100 },
                        children: [new TextRun({ text: 'Signature ______________________', font: 'Georgia', size: 22 })],
                      }),
                      new Paragraph({
                        spacing: { after: 80 },
                        children: [new TextRun({ text: `Name: ${rightName}`, font: 'Georgia', size: 22 })],
                      }),
                      new Paragraph({
                        spacing: { after: 80 },
                        children: [new TextRun({ text: `${block.right.roleLabel}: ${rightRole}`, font: 'Georgia', size: 22 })],
                      }),
                      new Paragraph({
                        children: [new TextRun({ text: 'Date ______________________', font: 'Georgia', size: 22 })],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          })
        );
      }
    }
  }

  const doc = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = (data.legalName || 'Vendor').replace(/[^a-zA-Z0-9_-]/g, '_');
  const prefix = agreementType === 'nda' ? 'Mutual_NDA' : 'Data_Supply_Agreement';
  const fileName = blank ? `${prefix}_Blank_Template.docx` : `${prefix}_${safeName}.docx`;
  saveAs(blob, fileName);
}
