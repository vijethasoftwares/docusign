export const AGREEMENT_TYPES = {
  nda: {
    id: 'nda',
    title: 'Mutual NDA',
    subtitle: 'Healthcare samples',
    badge: 'NDA',
    description:
      'Vendor shares healthcare samples with Vijetha for evaluation. The NDA limits onward sharing and AI use.',
  },
  dataSupply: {
    id: 'dataSupply',
    title: 'Data supply',
    subtitle: 'Egocentric video',
    badge: 'DATA SUPPLY',
    description:
      'Vendor supplies egocentric video datasets with configurable unit rate, batch size, payment stages, and timelines.',
  },
  custom: {
    id: 'custom',
    title: 'Custom',
    subtitle: 'From scratch',
    badge: 'CUSTOM',
    description:
      'Draft any project agreement from scratch (e.g., Call Center OTS, Annotation, Licensing) and send for e-signature.',
  },
};

export function formatEffectiveDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr + 'T00:00:00');
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export function getNdaSections(data) {
  const effectiveDate = formatEffectiveDate(data.effectiveDate);
  const legalName = data.legalName?.trim() || null;
  const vendorType = data.vendorType || 'Individual';
  const fullAddress = data.fullAddress?.trim() || null;
  const noticeEmail = data.noticeEmail?.trim() || null;
  const courtLocation = data.courtLocation?.trim() || 'Vijayawada, Andhra Pradesh';
  const regNumber = data.regNumber?.trim() || null;
  const vendorSignatory = data.vendorSignatory?.trim() || legalName || null;
  const vendorCapacity = data.vendorCapacity?.trim() || vendorType;
  const vijethaEmail = data.vijethaEmail?.trim() || null;
  const vijethaSignatory = data.vijethaSignatory?.trim() || null;
  const vijethaDesignation = data.vijethaDesignation?.trim() || null;

  return [
    {
      id: 1,
      tag: null,
      title: 'Mutual Confidentiality and Nondisclosure Agreement',
      blocks: [
        {
          type: 'p',
          parts: [
            { text: 'This Agreement takes effect on ' },
            { placeholder: '[Effective date]', value: effectiveDate },
            { text: ' (the “Effective Date”) between the following parties.' },
          ],
        },
        {
          type: 'p',
          parts: [
            { placeholder: '[Legal name]', value: legalName },
            ...(regNumber ? [{ text: ` (${regNumber})` }] : []),
          ],
        },
        {
          type: 'p',
          parts: [
            { text: 'Address: ' },
            { placeholder: '[Full address]', value: fullAddress },
            { text: ' (“Vendor”).' },
          ],
        },
        {
          type: 'p',
          parts: [{ text: 'VIJETHA SOFTWARES PRIVATE LIMITED / CIN U72900AP2022PTC122120' }],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'A company incorporated under the laws of India with its registered office at Vijetha Avenue, IT SEZ Rushikonda, Visakhapatnam, Andhra Pradesh – 530016, India (“Vijetha”).',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Each is a “Party” and together they are the “Parties”. Either Party may be the Disclosing Party or the Receiving Party depending on the information exchanged.',
            },
          ],
        },
        { type: 'h2', text: '1. Purpose' },
        {
          type: 'p',
          parts: [
            {
              text: 'The Parties wish to evaluate a potential commercial relationship involving healthcare datasets, data licensing, annotation and related services (“Purpose”). The Vendor may disclose selected sample datasets solely for preliminary assessment of format, quality, completeness, clinical relevance and suitability for a potential transaction. No commercial license or commitment is created by this Agreement.',
            },
          ],
        },
        { type: 'h2', text: '2. Confidential Information' },
        {
          type: 'p',
          parts: [
            {
              text: '“Confidential Information” includes non-public information disclosed in any form, whether marked confidential or not, including sample medical images, DICOM files, whole-slide images, clinical reports, recordings, annotations, labels, metadata, manifests, schemas, evaluation outputs, data inventories, source identities, pricing, proposals, technical information and negotiations. It includes third-party information a Party is authorized to disclose subject to confidentiality.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Confidential Information excludes information the Receiving Party can establish by contemporaneous written records: (a) is public without breach, (b) was lawfully known before receipt, (c) was lawfully received without duty of confidence from an independent third party, or (d) was independently developed without use of Confidential Information. Public availability of individual elements does not remove confidentiality from a non-public compilation or source relationship.',
            },
          ],
        },
      ],
    },
    {
      id: 2,
      tag: 'Sample access and security',
      title: null,
      blocks: [
        { type: 'h2', text: '3. Permitted Use and Access' },
        {
          type: 'p',
          parts: [
            {
              text: 'The Receiving Party shall use Confidential Information only for the Purpose, apply at least reasonable care and disclose it only to employees, officers and professional advisers with a strict need to know who are bound by confidentiality obligations at least as protective as these terms. The Receiving Party is responsible for their compliance. Vijetha shall not share samples with affiliates, customers, subcontractors, external platforms or other third parties without the Vendor’s prior written consent.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Vijetha may inspect samples and perform local, non-training quality and format checks solely for the Purpose. It shall not use samples or derivatives for AI/ML training, fine-tuning, benchmarking, model evaluation or validation, production, clinical decision-making, publication, commercial exploitation, resale, sublicensing or redistribution without a separate written authorization from the Vendor. Uploading samples to public or third-party AI tools, repositories or services is prohibited without prior written consent. No attempt to identify patients or link samples to identifiable records is permitted.',
            },
          ],
        },
        { type: 'h2', text: '4. Protection of Data Source Relationships and Non-Circumvention' },
        {
          type: 'p',
          parts: [
            {
              text: 'For twelve (12) months after the latest disclosure of a specifically identified data source under this Agreement, Vijetha shall not knowingly use that disclosure to bypass the Vendor by directly soliciting or contracting with that source for substantially similar datasets without the Vendor’s prior written consent, to the extent permitted by applicable law.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'This restriction does not apply to demonstrably pre-existing relationships or independently identified sources without use of the Vendor’s Confidential Information. It is intended to prevent misuse of confidential source relationships, not to restrict lawful independent business activity.',
            },
          ],
        },
        { type: 'h2', text: '5. Personal Data and Security' },
        {
          type: 'p',
          parts: [
            {
              text: 'The Vendor shall disclose only samples it is authorized to share and shall take reasonable steps to remove patient identifiers, including from metadata and embedded text where applicable. Each Party shall comply with applicable privacy and data-protection law. Vijetha shall maintain access controls, encryption in transit and at rest, and reasonable technical and organizational safeguards. If identifiable patient information is discovered, Vijetha shall stop processing the affected material, isolate it and promptly notify the Vendor for secure return or deletion. No re-identification or patient contact is permitted.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Vijetha shall notify the Vendor without undue delay and within 48 hours of becoming aware of any actual or reasonably suspected unauthorized access, loss or disclosure involving samples, cooperate in containment and remediation, and comply with applicable notification duties. Cross-border transfers and onward processing must comply with applicable law and agreed restrictions. Identifiable patient data shall not be intentionally exchanged under this Agreement. Any such exchange requires separate appropriate legal and contractual arrangements.',
            },
          ],
        },
      ],
    },
    {
      id: 3,
      tag: 'Retention, rights and remedies',
      title: null,
      blocks: [
        { type: 'h2', text: '6. Return, Deletion and Retention' },
        {
          type: 'p',
          parts: [
            {
              text: 'Unless otherwise agreed in writing, the evaluation period is thirty (30) calendar days from receipt of each sample. Upon expiry, completion of evaluation, termination or the Vendor’s written request, whichever occurs first, Vijetha shall cease use and within ten (10) business days return or securely delete samples, copies and derivatives containing sample information, and certify deletion upon request. Material required by law and inaccessible routine backups may be retained only as necessary, remain protected, and shall not be used operationally. Backups shall be deleted in the ordinary retention cycle.',
            },
          ],
        },
        { type: 'h2', text: '7. Required Disclosure' },
        {
          type: 'p',
          parts: [
            {
              text: 'If disclosure is legally compelled, the Receiving Party shall, where lawful, give prompt advance notice, reasonably cooperate with protective measures at the Disclosing Party’s expense, and disclose only what is legally required.',
            },
          ],
        },
        { type: 'h2', text: '8. Ownership and No Warranty' },
        {
          type: 'p',
          parts: [
            {
              text: 'All Confidential Information remains with its owner or relevant rights holder. No ownership, intellectual-property assignment or commercial license is granted. Only the limited evaluation permission expressly stated herein applies. Samples are provided “as is” for preliminary assessment, not clinical use. No warranty of representativeness, completeness or fitness is given. Commercial use, permitted processing, delivery and licensing rights must be addressed in a separate written agreement.',
            },
          ],
        },
        { type: 'h2', text: '9. Term and Survival' },
        {
          type: 'p',
          parts: [
            {
              text: 'This Agreement commences on the Effective Date and may be terminated by either Party on ten (10) days’ written notice.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Confidentiality obligations survive for three (3) years after termination. Trade secrets remain protected while legally qualifying as such. Restrictions on sample use, redistribution, re-identification and retained personal data continue for as long as samples or protected derivatives are retained. Section 4 survives for its stated period.',
            },
          ],
        },
        { type: 'h2', text: '10. Remedies and Liability' },
        {
          type: 'p',
          parts: [
            {
              text: 'Each Party may seek injunctive or other equitable relief, subject to applicable law and judicial discretion, for actual or threatened misuse of its Confidential Information, in addition to other remedies available at law. No automatic penalty or pre-agreed damages are imposed by this Agreement.',
            },
          ],
        },
        { type: 'h2', text: '11. Governing Law and Jurisdiction' },
        {
          type: 'p',
          parts: [
            {
              text: 'This Agreement is governed by the laws of India. Subject to applicable mandatory jurisdiction rules, the competent courts at ',
            },
            { placeholder: '[Court location]', value: courtLocation },
            {
              text: ', India shall have exclusive jurisdiction over disputes arising out of or relating to this Agreement.',
            },
          ],
        },
      ],
    },
    {
      id: 4,
      tag: 'General terms and signatures',
      title: null,
      blocks: [
        { type: 'h2', text: '12. General Terms' },
        {
          type: 'p',
          parts: [
            {
              text: 'This Agreement does not create an employment, agency, partnership or joint venture relationship, or require either Party to proceed with a transaction. Amendments and waivers must be in writing signed by both Parties. If a provision is unenforceable, the remainder shall continue to the extent legally permissible.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Neither Party may assign this Agreement without the other’s prior written consent, except to a successor in a bona fide reorganization that assumes these obligations. Electronic signatures and counterparts are permitted to the extent recognized by applicable law. This Agreement constitutes the entire agreement concerning its subject matter.',
            },
          ],
        },
        { type: 'h2', text: '13. Notices' },
        {
          type: 'p',
          parts: [{ placeholder: '[Legal name]', value: legalName }],
        },
        {
          type: 'p',
          parts: [
            { placeholder: '[Full address]', value: fullAddress },
            { text: '\nEmail: ' },
            { placeholder: '[Notice email]', value: noticeEmail },
          ],
        },
        {
          type: 'p',
          parts: [{ text: 'Vijetha Softwares Private Limited' }],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Vijetha Avenue, IT SEZ Rushikonda, Visakhapatnam, Andhra Pradesh – 530016, India\nEmail: ',
            },
            { placeholder: '[Notice email]', value: vijethaEmail },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Notices shall be sent by email with acknowledgment of receipt or by recognized courier to the details above, or to updated details notified in writing.',
            },
          ],
        },
        { type: 'h2', text: '14. Signatures' },
        {
          type: 'signatures',
          left: {
            heading: { placeholder: '[Legal name]', value: legalName },
            name: { placeholder: '[Authorised signatory]', value: vendorSignatory },
            roleLabel: 'Capacity',
            roleValue: { placeholder: '[Capacity]', value: vendorCapacity },
          },
          right: {
            heading: { text: 'VIJETHA SOFTWARES PRIVATE LIMITED' },
            name: { placeholder: '[Signatory name]', value: vijethaSignatory },
            roleLabel: 'Title',
            roleValue: { placeholder: '[Designation]', value: vijethaDesignation },
          },
        },
      ],
    },
  ];
}

export function getDataSupplySections(data) {
  const legalName = data.legalName?.trim() || null;
  const vendorType = data.vendorType || 'Individual';
  const fullAddress = data.fullAddress?.trim() || null;
  const noticeEmail = data.noticeEmail?.trim() || null;
  const regNumber = data.regNumber?.trim() || null;
  const panNumber = data.panNumber?.trim() || null;
  const gstinNumber = data.gstinNumber?.trim() || null;
  const vendorSignatory = data.vendorSignatory?.trim() || legalName || null;
  const vendorCapacity = data.vendorCapacity?.trim() || vendorType;
  const vijethaEmail = data.vijethaEmail?.trim() || null;
  const vijethaSignatory = data.vijethaSignatory?.trim() || null;
  const vijethaDesignation = data.vijethaDesignation?.trim() || null;

  // Dynamic Pricing & Payment Terms
  const unitRate = Number(data.unitRate) || 50;
  const batchHours = Number(data.batchHours) || 20000;
  const batchCount = Number(data.batchCount) || 20;
  const totalHours = batchHours * batchCount;
  const batchPrice = unitRate * batchHours;
  const maxBasePrice = unitRate * totalHours;

  const p1Pct = Number(data.stage1Pct ?? 10);
  const p2Pct = Number(data.stage2Pct ?? 30);
  const p3Pct = Number(data.stage3Pct ?? 60);

  const p1Amt = Math.round((batchPrice * p1Pct) / 100);
  const p2Amt = Math.round((batchPrice * p2Pct) / 100);
  const p3Amt = Math.round((batchPrice * p3Pct) / 100);

  const p1PerHr = ((unitRate * p1Pct) / 100).toFixed(2).replace(/\.00$/, '');
  const p2PerHr = ((unitRate * p2Pct) / 100).toFixed(2).replace(/\.00$/, '');

  const p1Timeline = data.stage1Timeline?.trim() || 'On Valid Delivery under clause 4.3';
  const p2Timeline = data.stage2Timeline?.trim() || '2-3 Working Days after Valid Delivery';
  const p3Timeline = data.stage3Timeline?.trim() || '3-5 Working Days after final QC report';

  const uploadDays = Number(data.uploadDays) || 7;
  const qcDays = Number(data.qcDays) || 15;
  const replaceDays = Number(data.replaceDays) || 2;
  const refundDays = Number(data.refundDays) || 7;
  const lateChargeUsd = Number(data.lateChargeUsd) || 20;

  return [
    {
      id: 1,
      tag: 'Page 1 — Parties, Order & Delivery',
      title: 'Egocentric Data Supply Agreement',
      blocks: [
        {
          type: 'p',
          parts: [
            {
              text: 'This Agreement takes effect on the date of the last signature in clause 15. The following parties agree to the order, quality requirements and declaration set out in this Agreement.',
            },
          ],
        },
        { type: 'h2', text: '1. Parties' },
        {
          type: 'p',
          parts: [
            {
              text: 'Buyer: VIJETHA SOFTWARES PRIVATE LIMITED (Vijetha)\nCIN U72900AP2022PTC122120 | GSTIN 37AAICV8360P1ZE\nCorporate office: 3rd Floor, Vasishta Bhavan, TCS Synergy Park, APHB Colony, Gachibowli, Hyderabad - 500032, Telangana, India.\nRegistered office: Vijetha Avenue, IT SEZ Rushikonda, Visakhapatnam, Andhra Pradesh - 530016, India.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            { text: 'Supplier: ' },
            { placeholder: '[Full legal name of individual or entity]', value: legalName },
            { text: `\nLegal form: ${vendorType} | Registration no.: ` },
            { placeholder: '[if applicable]', value: regNumber },
            { text: '\nRegistered or residential address: ' },
            { placeholder: '[Full address, state, country and PIN code]', value: fullAddress },
            { text: '\nPAN: ' },
            { placeholder: '[PAN]', value: panNumber },
            { text: ' | GSTIN: ' },
            { placeholder: '[if applicable]', value: gstinNumber },
            { text: ' | Notice email: ' },
            { placeholder: '[Email address]', value: noticeEmail },
            { text: '\nActing through: ' },
            { placeholder: '[Name and capacity of authorised representative]', value: vendorSignatory ? `${vendorSignatory} (${vendorCapacity})` : null },
          ],
        },
        { type: 'h2', text: '2. Order and price' },
        {
          type: 'p',
          parts: [
            {
              text: `The Supplier shall deliver and Vijetha shall purchase ${formatINR(totalHours)} approved hours of non-exclusive first-person video with original audio for onward commercial licensing, including AI and machine learning. Each of ${batchCount} batches must yield ${formatINR(batchHours)} approved hours, subject to the closure and cancellation rights below.`,
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: `• Unit rate: One approved recording hour — INR ${formatINR(unitRate)}\n• Each full batch: ${formatINR(batchHours)} approved hours — INR ${formatINR(batchPrice)}\n• Maximum base price: ${formatINR(totalHours)} approved hours — INR ${formatINR(maxBasePrice)}`,
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'The rate includes capture, participant fees, processing, redaction, transfer and replacements. GST is additional only if lawfully chargeable and properly invoiced. No separate buffer is ordered. Extra hours require a signed order.',
            },
          ],
        },
        { type: 'h2', text: '3. Delivery instructions' },
        {
          type: 'p',
          parts: [
            {
              text: `3.1 Vijetha shall authorise each batch in writing, identifying the destination, naming rules and any agreed QC criteria. The Supplier shall upload the complete batch securely within ${uploadDays} Working Days after authorisation, at its expense. No advance is due. The parties may agree a different delivery date in writing.`,
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '3.2 Working Days exclude Sundays and public holidays in Telangana, Andhra Pradesh or the state of the Supplier’s address in clause 1. Periods start the day after the triggering event. Other days are calendar days. All times are Indian Standard Time.',
            },
          ],
        },
      ],
    },
    {
      id: 2,
      tag: 'Page 2 — Batch approval and payment',
      title: null,
      blocks: [
        { type: 'h2', text: '4. Delivery and duplicate screening' },
        {
          type: 'p',
          parts: [
            {
              text: '4.1 For each upload the Supplier shall provide the files and manifest specified in clause 10, a delivery note listing batch number, clip count and recorded duration, a redaction report, a consent reference for each asset ID and a duplicate-check report. Incomplete submissions do not constitute delivery.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '4.2 Duplicate footage includes identical and near-duplicate material found in whole or part within this batch, in earlier deliveries or in material Vijetha already holds from another source. Renaming, cropping, mirroring or re-encoding does not make footage unique. Count each unique second once. Reject and replace the affected duration under Schedule B.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: `4.3 Vijetha shall promptly screen the submission and report matches by asset ID and duration. The Supplier must replace all flagged duplicates free of charge before the first payment. Valid Delivery occurs when Vijetha verifies ${formatINR(batchHours)} hours cleared by initial screening and all required documents, and shall be confirmed promptly in writing.`,
            },
          ],
        },
        { type: 'h2', text: '5. Quality control (QC)' },
        {
          type: 'p',
          parts: [
            {
              text: `5.1 Vijetha and its customers may inspect, sample and run automated checks. Vijetha shall issue a final written report within ${qcDays} calendar days after Valid Delivery, including review of timely corrections. The report shall state approved and rejected durations, affected IDs and reasons. Payment and silence do not constitute approval.`,
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: `5.2 Each approved hour consists of 3,600 seconds of compliant footage passing QC. Aggregate seconds before conversion. The minimum is ${formatINR(batchHours)} approved hours per batch. Any sample-based rejection of a whole batch requires a sampling method and defect threshold agreed in writing before upload. Otherwise rejection applies only to identified noncompliant records.`,
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: `5.3 The Supplier shall correct or replace failed records within ${replaceDays} Working Days of notice, at no charge. This does not restart the original QC clock. Vijetha shall report separately on replacements received too late for that report within ${qcDays} calendar days of receipt. Undisputed hours remain payable on schedule.`,
            },
          ],
        },
        { type: 'h2', text: '6. Payment for each batch before applicable GST' },
        {
          type: 'p',
          parts: [
            {
              text: `• ${p1Pct}% / Initial — ${p1Timeline} — INR ${formatINR(p1Amt)}\n• ${p2Pct}% / Second — ${p2Timeline} — INR ${formatINR(p2Amt)}\n• ${p3Pct}% / Balance — ${p3Timeline} — Up to INR ${formatINR(p3Amt)}`,
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: `6.1 The first two payments are provisional, at INR ${p1PerHr} and INR ${p2PerHr} per delivered hour respectively. For full approval the balance is INR ${formatINR(p3Amt)}. Otherwise pay INR ${formatINR(unitRate)} per approved hour less prior payments allocated to those hours and any documented credits under clause 7. Settle newly approved replacements within 3-5 Working Days of their report, crediting payments carried forward.`,
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '6.2 The Supplier shall invoice each stage and provide PAN, address, bank proof and GST registration if applicable before delivery. Vijetha shall pay in INR to a verified account in the Supplier’s name, independently confirm changes and issue certificates for statutory withholding. The Supplier shall file required returns and reimburse documented tax credit losses caused by its default.',
            },
          ],
        },
      ],
    },
    {
      id: 3,
      tag: 'Page 3 — Refunds and liability',
      title: null,
      blocks: [
        { type: 'h2', text: '7. Replacement and refund obligations' },
        {
          type: 'p',
          parts: [
            {
              text: '7.1 Shortfall. If a paid batch falls below the clause 5.2 minimum or duplicates are found after payment, Vijetha shall notify the Supplier of the affected hours. The Supplier must restore the shortfall with unique compliant footage under clause 5.3. If the Supplier cannot replace it, misses the deadline or the replacement fails QC, Vijetha may require a refund for all affected hours and close the batch at the approved quantity.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '7.2 Amount due. The Supplier shall return every amount actually paid for unreplaced duplicate, rejected or missing hours, including related tax adjustments. The same rule applies on termination. Allocate payments by recorded duration. A timely approved replacement takes the original payment credit. No amount is payable twice for the same duration.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: `7.3 Deadline. Vijetha shall deliver a written refund demand listing the batch, asset IDs or missing duration, reasons, payments and net amount. The Supplier shall pay Vijetha within ${refundDays} Working Days after receipt. Vijetha may offset documented refunds against amounts due with a written calculation.`,
            },
          ],
        },
        { type: 'h2', text: '8. Late refund and cloud costs' },
        {
          type: 'p',
          parts: [
            {
              text: `8.1 If any refund remains overdue at the end of the ${refundDays}th Working Day, the Supplier shall owe Vijetha the outstanding principal plus a one-time stipulated charge of USD ${lateChargeUsd} per affected recording hour still unpaid, prorated for fractions and partial refunds, subject to reasonable compensation recoverable under applicable law.`,
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '8.2 The Supplier shall also reimburse actual, reasonable and documented incremental cloud storage, processing, transfer and deletion costs directly caused by the affected footage, without markup or duplicate recovery. Pay these sums on demand in INR using the FBIL USD/INR reference rate.',
            },
          ],
        },
        { type: 'h2', text: '9. Claims and limits' },
        {
          type: 'p',
          parts: [
            {
              text: '9.1 The Supplier shall indemnify Vijetha and its affiliates for losses arising from false declarations, infringement, privacy breaches or breach of the warranties in clauses 10 and 11, including customer refunds, removal costs, reasonable legal fees and legally recoverable fines.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: `9.2 Neither party is liable for indirect losses or lost profits. Each party’s aggregate liability is capped at INR ${formatINR(maxBasePrice)}. These limits and exclusions do not apply to fraud, wilful misconduct, payment obligations, clauses 7 and 8, indemnities, tax recovery, confidentiality, privacy or intellectual property breaches.`,
            },
          ],
        },
      ],
    },
    {
      id: 4,
      tag: 'Page 4 — Recording and privacy standards',
      title: null,
      blocks: [
        { type: 'h2', text: '10. Technical specifications and manifest' },
        {
          type: 'p',
          parts: [
            {
              text: '10.1 Comply with Schedules A and B. Show a continuous real task, hands and objects clearly from a head or chest mount. Supply one view per wearer per session with original audio. Minimum 720 px on the shorter side, 2 Mbps bitrate, 30 fps, 300 seconds per clip, MP4/AVI/MOV/MKV/MXF (prefer H.264/H.265).',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '10.2 Exclude staged, idle, edited, AI-generated, synthetic, cropped, filtered, upscaled, time-altered, screen, game, third-person, selfie, fixed-camera, drone, vehicle, tutorial or vlog footage, sexual content and graphic violence. Remove supplier and platform marks.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '10.3 Provide one neutral manifest row per clip with asset_id, duration_sec, width, height, fps, codec, container, category, environment and batch_no. Keep consent links separately secured.',
            },
          ],
        },
        { type: 'h2', text: '11. Provenance, consent and privacy warranties' },
        {
          type: 'p',
          parts: [
            {
              text: '11.1 The Supplier warrants authentic private originals captured by its participants or contracted partners, accurate records and all permissions for clause 12. No public datasets or scraped files are permitted.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '11.2 Use only freely participating, lawfully paid adults aged 18 or older with recorded informed consent. Exclude minors, intimate or unlawful activity, readable personal/financial info, washrooms, hospitals, schools, religious services and government/defence premises. Redact bystander faces, plates and identifiable speech.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '11.3 Comply with applicable privacy and IT law, including the Digital Personal Data Protection Act, 2023 and Information Technology Act, 2000. Report breaches within 12 hours of awareness and consent withdrawals within two Working Days.',
            },
          ],
        },
      ],
    },
    {
      id: 5,
      tag: 'Page 5 — Licence, confidentiality & general terms',
      title: null,
      blocks: [
        { type: 'h2', text: '12. Licence and continuing review' },
        {
          type: 'p',
          parts: [
            {
              text: '12.1 On payment in full for each approved record, the Supplier retains ownership and grants Vijetha a worldwide, perpetual, irrevocable, royalty-free, transferable, sublicensable non-exclusive licence to copy, adapt, annotate, distribute, resell without attribution and commercialise it for all lawful purposes.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: '12.2 Vijetha may reopen approvals within 12 months for duplicates or warranty breaches, and anytime for withdrawals or valid privacy complaints.',
            },
          ],
        },
        { type: 'h2', text: '13. Confidentiality and term' },
        {
          type: 'p',
          parts: [
            {
              text: '13.1 Protect non-public terms, pricing, records and customer details during the term and for three years afterwards. 13.2 During the term the Supplier shall not bypass Vijetha to solicit or supply customers introduced through this order without written consent. 13.3 Term ends on the later of 12 months from effectiveness and final settlement.',
            },
          ],
        },
        { type: 'h2', text: '14. Notices, disputes and entire agreement' },
        {
          type: 'p',
          parts: [
            {
              text: 'Indian law governs. After 30 days of unsuccessful negotiation following dispute notice, refer disputes to a sole arbitrator under the Arbitration and Conciliation Act, 1996. Seat: Hyderabad, India. Proceedings in English. Electronic signatures and counterparts are permitted.',
            },
          ],
        },
      ],
    },
    {
      id: 6,
      tag: 'Page 6 — Schedule A (Mandatory technical requirements)',
      title: null,
      blocks: [
        { type: 'h2', text: 'Schedule A: Binding specifications for every batch' },
        {
          type: 'p',
          parts: [
            {
              text: '01 Source: Existing, pre-recorded, off-the-shelf (OTS) footage only.\n02 Camera viewpoint: Head or chest mount giving genuine first-person POV.\n03 Frame rate: Minimum 30 FPS (no interpolation).\n04 Resolution: Native & delivered at least 720p (720px shorter side).\n05 Individual duration: At least 5 minutes (300 seconds) per clip.\n06 Video condition: Raw, original, unprocessed footage (only required privacy redactions permitted).\n07 Original audio: Natural ambient/background sound required.\n08 Narration: No voiceover, scripted narration or dubbed commentary.\n09 Orientation: Correct natural orientation without flipping or mirroring.\n10 File integrity: Files must open, play end-to-end, and comply with clause 10.',
            },
          ],
        },
      ],
    },
    {
      id: 7,
      tag: 'Page 7 — Schedule B (Rejection criteria and remedies)',
      title: null,
      blocks: [
        { type: 'h2', text: 'Schedule B: Grounds for rejection' },
        {
          type: 'p',
          parts: [
            {
              text: '01 Low frame rate (< 30 FPS) | 02 Low resolution (< 720p) | 03 Short duration (< 5 min) | 04 Incorrect viewpoint (non-POV) | 05 Missing sound (muted/silent) | 06 Added audio (voiceover/dubbed) | 07 Incorrect orientation (flipped/mirrored) | 08 Manipulated footage (synthetic/edits) | 09 Duplicates (identical/near-duplicate) | 10 File failure (corrupt/unreadable) | 11 Unsupported source (missing consent/provenance) | 12 Category mismatch.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            {
              text: 'Rejected hours are unpaid unless and until compliant replacements pass QC.',
            },
          ],
        },
      ],
    },
    {
      id: 8,
      tag: 'Page 8 — Declaration and signatures',
      title: null,
      blocks: [
        { type: 'h2', text: '15. Supplier declaration and signatures' },
        {
          type: 'p',
          parts: [
            {
              text: 'The Supplier confirms the warranties in clauses 10 and 11 at each delivery. Both parties agree to this Agreement and both Schedules.',
            },
          ],
        },
        {
          type: 'p',
          parts: [
            { text: 'Buyer notice email: ' },
            { placeholder: '[Buyer notice email]', value: vijethaEmail },
          ],
        },
        {
          type: 'signatures',
          left: {
            heading: { text: 'For Vijetha Softwares Private Limited' },
            name: { placeholder: '[Signatory name]', value: vijethaSignatory },
            roleLabel: 'Capacity',
            roleValue: { placeholder: '[Capacity]', value: vijethaDesignation },
          },
          right: {
            heading: { placeholder: 'Supplier [Legal name]', value: legalName ? `Supplier: ${legalName}` : null },
            name: { placeholder: '[Authorised signatory]', value: vendorSignatory },
            roleLabel: 'Capacity',
            roleValue: { placeholder: '[Capacity]', value: vendorCapacity },
          },
        },
      ],
    },
  ];
}


export function getCustomSections(data) {
  const effectiveDate = formatEffectiveDate(data.effectiveDate);
  const legalName = data.legalName?.trim() || null;
  const fullAddress = data.fullAddress?.trim() || null;
  const noticeEmail = data.noticeEmail?.trim() || null;
  const vendorSignatory = data.vendorSignatory?.trim() || legalName || null;
  const vendorCapacity = data.vendorCapacity?.trim() || data.vendorType || 'Individual';
  const vijethaSignatory = data.vijethaSignatory?.trim() || null;
  const vijethaDesignation = data.vijethaDesignation?.trim() || null;

  const customTitle = data.customTitle?.trim() || 'Service & Data Agreement';
  const rawBody =
    data.customBody?.trim() ||
    '1. Scope of Work\nDescribe the deliverables, timelines, and quality requirements here.\n\n2. Commercials & Payment Terms\nSpecify unit rates, milestones, and payment schedule.\n\n3. Confidentiality & Governing Law\nThis Agreement is governed by the laws of India.';

  const paragraphs = rawBody.split(/\n{2,}/).map((block) => {
    const trimmed = block.trim();
    const lines = trimmed.split('\n');
    const firstLine = lines[0];
    const isHeading = /^(\d+\.|##\s)/.test(firstLine);
    if (isHeading && lines.length > 1) {
      return [
        { type: 'h2', text: firstLine.replace(/^##\s*/, '') },
        { type: 'p', parts: [{ text: lines.slice(1).join('\n') }] },
      ];
    }
    if (isHeading) {
      return [{ type: 'h2', text: firstLine.replace(/^##\s*/, '') }];
    }
    return [{ type: 'p', parts: [{ text: trimmed }] }];
  });

  return [
    {
      id: 1,
      tag: null,
      title: customTitle,
      blocks: [
        {
          type: 'p',
          parts: [
            { text: 'This Agreement takes effect on ' },
            { placeholder: '[Effective date]', value: effectiveDate },
            { text: ' between VIJETHA SOFTWARES PRIVATE LIMITED (“Vijetha”) and ' },
            { placeholder: '[Legal name]', value: legalName },
            { text: ', located at ' },
            { placeholder: '[Full address]', value: fullAddress },
            { text: ' (Email: ' },
            { placeholder: '[Notice email]', value: noticeEmail },
            { text: ') (“Vendor”).' },
          ],
        },
        ...paragraphs.flat(),
        { type: 'h2', text: 'Signatures' },
        {
          type: 'signatures',
          left: {
            heading: { placeholder: '[Legal name]', value: legalName },
            name: { placeholder: '[Authorised signatory]', value: vendorSignatory },
            roleLabel: 'Capacity',
            roleValue: { placeholder: '[Capacity]', value: vendorCapacity },
          },
          right: {
            heading: { text: 'VIJETHA SOFTWARES PRIVATE LIMITED' },
            name: { placeholder: '[Signatory name]', value: vijethaSignatory },
            roleLabel: 'Title',
            roleValue: { placeholder: '[Designation]', value: vijethaDesignation },
          },
        },
      ],
    },
  ];
}
