import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { readCollection, writeCollection, storeImage } from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const DEFAULT_FOLDERS = ['Egocentric', 'Call Center OTS', 'Healthcare NDA'];
const DEFAULT_SETTINGS = {
  signedCopyEmails: ['cso@vijethasoftwares.com', 'ceo@vijethasoftwares.com'],
  vijethaSignatory: '',
  vijethaDesignation: '',
  vijethaSignatureImage: null,
  vijethaStampImage: null,
};

function getTransporter() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS || process.env.SMTP_USER === 'your-email@gmail.com') {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

// --- Settings ---
app.get('/api/settings', async (req, res) => {
  const settings = await readCollection('settings', DEFAULT_SETTINGS);
  res.json({ ...DEFAULT_SETTINGS, ...settings });
});

app.post('/api/settings', async (req, res) => {
  const current = await readCollection('settings', DEFAULT_SETTINGS);
  const body = req.body || {};
  let sigImg = body.vijethaSignatureImage !== undefined ? body.vijethaSignatureImage : current.vijethaSignatureImage;
  let stampImg = body.vijethaStampImage !== undefined ? body.vijethaStampImage : current.vijethaStampImage;

  if (sigImg && sigImg.startsWith('data:')) {
    sigImg = await storeImage(sigImg, `vijetha-signature-${Date.now()}.png`);
  }
  if (stampImg && stampImg.startsWith('data:')) {
    stampImg = await storeImage(stampImg, `vijetha-stamp-${Date.now()}.png`);
  }

  const updated = {
    ...DEFAULT_SETTINGS,
    ...current,
    ...body,
    vijethaSignatureImage: sigImg,
    vijethaStampImage: stampImg,
  };
  await writeCollection('settings', updated);
  res.json(updated);
});

// Download all & optional cleanup
app.post('/api/cleanup', async (req, res) => {
  const { clearAfterExport } = req.body || {};
  const contracts = await readCollection('contracts', []);
  const projects = await readCollection('projects', []);
  if (clearAfterExport) {
    await writeCollection('contracts', []);
    await writeCollection('projects', []);
  }
  res.json({
    exportedAt: new Date().toISOString(),
    contracts,
    projects,
    cleared: Boolean(clearAfterExport),
  });
});

// --- Templates ---
app.get('/api/templates', async (req, res) => {
  const templates = await readCollection('templates', []);
  res.json(templates);
});

app.post('/api/templates', async (req, res) => {
  const { name, agreementType, folder, formData } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Template name is required' });
  const templates = await readCollection('templates', []);
  const tpl = {
    id: crypto.randomUUID(),
    name: name.trim(),
    agreementType: agreementType || 'custom',
    folder: folder || 'Egocentric',
    // Preserve terms & payment config, strip vendor-specific fields
    formData: {
      ...(formData || {}),
      legalName: '',
      noticeEmail: '',
      phone: '',
      fullAddress: '',
      panNumber: '',
      gstinNumber: '',
      regNumber: '',
      vendorSignatory: '',
      effectiveDate: '',
    },
    createdAt: new Date().toISOString(),
  };
  templates.push(tpl);
  await writeCollection('templates', templates);
  res.status(201).json(tpl);
});

app.delete('/api/templates/:id', async (req, res) => {
  const templates = await readCollection('templates', []);
  await writeCollection(
    'templates',
    templates.filter((t) => t.id !== req.params.id)
  );
  res.json({ ok: true });
});

// --- Folders ---
app.get('/api/folders', async (req, res) => {
  const folders = await readCollection('folders', DEFAULT_FOLDERS);
  res.json(folders);
});

app.post('/api/folders', async (req, res) => {
  const name = (req.body?.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Folder name is required' });
  const folders = await readCollection('folders', DEFAULT_FOLDERS);
  if (!folders.includes(name)) {
    folders.push(name);
    await writeCollection('folders', folders);
  }
  res.status(201).json(folders);
});

// --- Projects & RFQs ---
app.get('/api/projects', async (req, res) => {
  const projects = await readCollection('projects', []);
  res.json(projects.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

app.post('/api/projects', async (req, res) => {
  const { clientName, title, folder, projectType, dataRequirements, quantityHours, termsAndConditions } = req.body || {};
  if (!title?.trim()) return res.status(400).json({ error: 'Project title is required' });
  const projects = await readCollection('projects', []);
  const year = new Date().getFullYear();
  const seq = String(projects.length + 1).padStart(3, '0');
  const pType = projectType || 'OTS Dataset';
  const releaseType = pType === 'OTS Dataset' ? 'RFQ' : 'RFP';
  const project = {
    id: crypto.randomUUID(),
    projectId: `PRJ-${year}-${seq}`,
    clientName: (clientName || '').trim(),
    title: title.trim(),
    folder: folder || 'Egocentric',
    projectType: pType,
    releaseType,
    dataRequirements: (dataRequirements || '').trim(),
    quantityHours: Number(quantityHours) || 0,
    termsAndConditions: (termsAndConditions || '').trim(),
    rfqToken: crypto.randomBytes(16).toString('hex'),
    rfqs: [],
    createdAt: new Date().toISOString(),
  };
  projects.push(project);
  await writeCollection('projects', projects);
  res.status(201).json(project);
});

// Send RFQ / RFP link to vendor emails
app.post('/api/projects/:id/send-rfq', async (req, res) => {
  const { emails } = req.body || {};
  const projects = await readCollection('projects', []);
  const idx = projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });

  const project = projects[idx];
  if (!project.rfqToken) {
    project.rfqToken = crypto.randomBytes(16).toString('hex');
    projects[idx] = project;
    await writeCollection('projects', projects);
  }

  const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const rfqUrl = `${appUrl}/rfq/${project.rfqToken}`;
  const emailList = (Array.isArray(emails) ? emails : String(emails || '').split(','))
    .map((e) => e.trim())
    .filter(Boolean);

  let sentCount = 0;
  const transporter = getTransporter();
  if (transporter && emailList.length > 0) {
    for (const to of emailList) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to,
          subject: `${project.releaseType || 'RFQ'} Invitation: ${project.title} (${project.projectId}) — Vijetha Softwares`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1d1a;">
              <div style="background: #12382b; color: #fff; padding: 18px 24px; border-radius: 8px 8px 0 0;">
                <h2 style="margin: 0; font-size: 18px;">Vijetha Softwares — ${project.releaseType || 'RFQ'}</h2>
              </div>
              <div style="border: 1px solid #e5e3dc; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
                <p>You are invited to submit your quote/proposal for <strong>${project.title}</strong> (${project.projectId}).</p>
                <p><strong>Project Type:</strong> ${project.projectType}<br/>
                <strong>Quantity:</strong> ${project.quantityHours || 'As specified'} Approved Recording Hours</p>
                <p style="margin: 24px 0;">
                  <a href="${rfqUrl}" style="background: #144d39; color: #ffffff; padding: 12px 22px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">
                    View ${project.releaseType || 'RFQ'} &amp; Submit Quote
                  </a>
                </p>
                <p style="font-size: 12px; color: #5c615c;">Or copy this link:<br/>${rfqUrl}</p>
              </div>
            </div>
          `,
        });
        sentCount++;
      } catch (err) {
        console.error('RFQ email failed for', to, err.message);
      }
    }
  }

  res.json({ rfqUrl, sentCount, totalEmails: emailList.length });
});

// Public RFQ / RFP portal GET
app.get('/api/rfq/:token', async (req, res) => {
  const projects = await readCollection('projects', []);
  const project = projects.find((p) => p.rfqToken === req.params.token);
  if (!project) return res.status(404).json({ error: 'Invalid or expired RFQ/RFP link' });
  res.json(project);
});

// Public RFQ / RFP portal POST (vendor submits quote)
app.post('/api/rfq/:token', async (req, res) => {
  const { vendorName, vendorPhone, vendorEmail, quotedRate, notes } = req.body || {};
  if (!vendorName?.trim() || !vendorEmail?.trim() || !quotedRate) {
    return res.status(400).json({ error: 'Vendor name, email, and quoted price are required' });
  }
  const projects = await readCollection('projects', []);
  const idx = projects.findIndex((p) => p.rfqToken === req.params.token);
  if (idx === -1) return res.status(404).json({ error: 'Invalid or expired RFQ/RFP link' });

  const rfq = {
    id: crypto.randomUUID(),
    vendorName: vendorName.trim(),
    vendorPhone: (vendorPhone || '').trim(),
    vendorEmail: vendorEmail.trim(),
    quotedRate: Number(quotedRate),
    notes: (notes || '').trim(),
    status: 'Quote Received',
    createdAt: new Date().toISOString(),
  };
  projects[idx].rfqs = projects[idx].rfqs || [];
  projects[idx].rfqs.push(rfq);
  await writeCollection('projects', projects);
  res.status(201).json({ ok: true, rfq });
});

app.post('/api/projects/:id/rfq', async (req, res) => {
  const { vendorName, vendorEmail, quotedRate, notes, status } = req.body || {};
  const projects = await readCollection('projects', []);
  const idx = projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });

  const rfq = {
    id: crypto.randomUUID(),
    vendorName: (vendorName || '').trim(),
    vendorEmail: (vendorEmail || '').trim(),
    quotedRate: quotedRate || '',
    notes: notes || '',
    status: status || 'Quote Received',
    contractId: null,
    createdAt: new Date().toISOString(),
  };
  projects[idx].rfqs = projects[idx].rfqs || [];
  projects[idx].rfqs.push(rfq);
  await writeCollection('projects', projects);
  res.status(201).json(projects[idx]);
});

// --- Contracts ---
app.get('/api/contracts', async (req, res) => {
  const contracts = await readCollection('contracts', []);
  res.json(contracts.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
});

app.post('/api/contracts', async (req, res) => {
  const { id, agreementType, folder, projectId, includeNda, formData } = req.body;
  const contracts = await readCollection('contracts', []);
  const now = new Date().toISOString();

  if (id) {
    const idx = contracts.findIndex((c) => c.id === id);
    if (idx !== -1) {
      contracts[idx] = {
        ...contracts[idx],
        agreementType: agreementType || contracts[idx].agreementType,
        folder: folder || contracts[idx].folder || 'Egocentric',
        projectId: projectId !== undefined ? projectId : contracts[idx].projectId,
        includeNda: includeNda !== undefined ? includeNda : contracts[idx].includeNda,
        formData: formData || contracts[idx].formData,
        updatedAt: now,
      };
      await writeCollection('contracts', contracts);
      return res.json(contracts[idx]);
    }
  }

  const newContract = {
    id: crypto.randomUUID(),
    agreementType: agreementType || 'nda',
    folder: folder || 'Egocentric',
    projectId: projectId || null,
    includeNda: Boolean(includeNda),
    formData: formData || {},
    status: 'draft',
    signToken: null,
    sentTo: null,
    sentAt: null,
    signedAt: null,
    signatureData: null,
    createdAt: now,
    updatedAt: now,
  };
  contracts.push(newContract);
  await writeCollection('contracts', contracts);
  res.status(201).json(newContract);
});

app.delete('/api/contracts/:id', async (req, res) => {
  const contracts = await readCollection('contracts', []);
  await writeCollection(
    'contracts',
    contracts.filter((c) => c.id !== req.params.id)
  );
  res.json({ ok: true });
});

// Send contract (with draft summary enclosed)
app.post('/api/contracts/:id/send', async (req, res) => {
  const { email } = req.body;
  const contracts = await readCollection('contracts', []);
  const idx = contracts.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Contract not found' });

  const contract = contracts[idx];
  const recipientEmail = (email || contract.formData?.noticeEmail || '').trim();
  if (!recipientEmail) return res.status(400).json({ error: 'Vendor email is required' });

  const token = contract.signToken || crypto.randomBytes(24).toString('hex');
  const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const signingUrl = `${appUrl}/sign/${token}`;

  contract.signToken = token;
  contract.status = contract.status === 'signed' ? 'signed' : 'sent';
  contract.sentTo = recipientEmail;
  contract.sentAt = new Date().toISOString();
  contract.updatedAt = new Date().toISOString();
  contracts[idx] = contract;
  await writeCollection('contracts', contracts);

  let emailSent = false;
  let emailError = null;
  const transporter = getTransporter();

  if (transporter) {
    try {
      const docTitle =
        contract.agreementType === 'dataSupply'
          ? 'Egocentric Data Supply Agreement'
          : contract.agreementType === 'custom'
          ? contract.formData?.customTitle || 'Service & Data Agreement'
          : 'Mutual Confidentiality and Nondisclosure Agreement';
      const bundleLabel = contract.includeNda && contract.agreementType !== 'nda' ? `${docTitle} + Mutual NDA` : docTitle;

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: recipientEmail,
        subject: `Action Required: Please sign ${bundleLabel} — Vijetha Softwares`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; color: #1a1d1a;">
            <div style="background: #12382b; color: #fff; padding: 18px 24px; border-radius: 8px 8px 0 0;">
              <h2 style="margin: 0; font-size: 18px;">Vijetha Softwares Private Limited</h2>
            </div>
            <div style="border: 1px solid #e5e3dc; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
              <p>Hello ${contract.formData?.legalName || 'Vendor'},</p>
              <p>Please review the enclosed draft details and sign the <strong>${bundleLabel}</strong> with Vijetha Softwares Private Limited.</p>
              <div style="background: #f7f6f2; border: 1px solid #e5e3dc; padding: 14px; border-radius: 6px; margin: 16px 0; font-size: 13px;">
                <strong>Draft Summary Enclosed:</strong><br/>
                Folder: ${contract.folder || 'General'}<br/>
                ${contract.projectId ? `Project ID: ${contract.projectId}<br/>` : ''}
                ${contract.agreementType === 'dataSupply' ? `Unit Rate: INR ${contract.formData?.unitRate || 50}/hr | Batches: ${contract.formData?.batchCount || 20} x ${contract.formData?.batchHours || 20000} hrs<br/>` : ''}
                Includes: ${bundleLabel}
              </div>
              <p style="margin: 24px 0;">
                <a href="${signingUrl}" style="background: #144d39; color: #ffffff; padding: 12px 22px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Review &amp; Sign Agreement
                </a>
              </p>
              <p style="font-size: 12px; color: #5c615c;">Or copy this link:<br/>${signingUrl}</p>
            </div>
          </div>
        `,
      });
      emailSent = true;
    } catch (err) {
      emailError = err.message;
    }
  }

  res.json({ contract, signingUrl, emailSent, emailError });
});

// Public signing portal GET
app.get('/api/sign/:token', async (req, res) => {
  const contracts = await readCollection('contracts', []);
  const contract = contracts.find((c) => c.signToken === req.params.token);
  if (!contract) return res.status(404).json({ error: 'Invalid or expired signing link' });
  const settings = await readCollection('settings', DEFAULT_SETTINGS);
  res.json({
    ...contract,
    vijethaDefaults: {
      vijethaSignatory: settings.vijethaSignatory,
      vijethaDesignation: settings.vijethaDesignation,
      vijethaSignatureImage: settings.vijethaSignatureImage,
      vijethaStampImage: settings.vijethaStampImage,
    },
  });
});

// Public signing portal POST
app.post('/api/sign/:token', async (req, res) => {
  const { signatureImage, stampImage, signerName, signerCapacity, signerPlace, signerDate } = req.body;
  const contracts = await readCollection('contracts', []);
  const idx = contracts.findIndex((c) => c.signToken === req.params.token);
  if (idx === -1) return res.status(404).json({ error: 'Invalid or expired signing link' });
  if (!signatureImage || !signerName) {
    return res.status(400).json({ error: 'Signature and signatory name are required' });
  }

  const storedSig = await storeImage(signatureImage, `sig-${contracts[idx].id}-${Date.now()}.png`);
  const storedStamp = stampImage
    ? await storeImage(stampImage, `stamp-${contracts[idx].id}-${Date.now()}.png`)
    : null;

  const now = new Date().toISOString();
  contracts[idx].status = 'signed';
  contracts[idx].signedAt = now;
  contracts[idx].updatedAt = now;
  contracts[idx].signatureData = {
    signatureImage: storedSig,
    stampImage: storedStamp,
    signerName,
    signerCapacity: signerCapacity || '',
    signerPlace: signerPlace || '',
    signerDate: signerDate || new Date().toLocaleDateString('en-IN'),
  };
  await writeCollection('contracts', contracts);

  // Notify configured signed-copy recipients
  const settings = await readCollection('settings', DEFAULT_SETTINGS);
  const recipients = (settings.signedCopyEmails || DEFAULT_SETTINGS.signedCopyEmails).filter(Boolean);
  const transporter = getTransporter();
  if (transporter && recipients.length > 0) {
    try {
      const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
      const signedUrl = `${appUrl}/sign/${contracts[idx].signToken}`;
      const vendorName = contracts[idx].formData?.legalName || 'Vendor';
      const folderName = contracts[idx].folder || 'General';
      const docTitle =
        contracts[idx].agreementType === 'dataSupply'
          ? 'Egocentric Data Supply Agreement'
          : contracts[idx].agreementType === 'custom'
          ? contracts[idx].formData?.customTitle || 'Service & Data Agreement'
          : 'Mutual Confidentiality and Nondisclosure Agreement';

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: recipients.join(', '),
        subject: `Signed Copy: ${docTitle} — ${vendorName} (${folderName})`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1d1a;">
            <div style="background: #12382b; color: #fff; padding: 18px 24px; border-radius: 8px 8px 0 0;">
              <h2 style="margin: 0; font-size: 18px;">Vijetha Softwares — Signed Contract Copy</h2>
            </div>
            <div style="border: 1px solid #e5e3dc; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
              <p><strong>${vendorName}</strong> has signed the <strong>${docTitle}</strong>.</p>
              <p><strong>Folder:</strong> ${folderName}<br/>
              <strong>Signatory:</strong> ${signerName} (${signerCapacity || 'N/A'})<br/>
              <strong>Signed at:</strong> ${now}</p>
              <p style="margin: 24px 0;">
                <a href="${signedUrl}" style="background: #144d39; color: #ffffff; padding: 12px 22px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">
                  View &amp; Print Signed Contract
                </a>
              </p>
            </div>
          </div>
        `,
      });
    } catch (err) {
      console.error('Failed to send signed copy:', err.message);
    }
  }

  res.json(contracts[idx]);
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`Vijetha Contract Studio server running on http://localhost:${PORT}`);
  });
}

export default app;
