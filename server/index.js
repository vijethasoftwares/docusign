import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'contracts.json');
const FOLDERS_FILE = path.join(DATA_DIR, 'folders.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
}
if (!fs.existsSync(FOLDERS_FILE)) {
  fs.writeFileSync(
    FOLDERS_FILE,
    JSON.stringify(['Egocentric', 'Call Center OTS', 'Healthcare NDA'], null, 2)
  );
}

function readFolders() {
  try {
    return JSON.parse(fs.readFileSync(FOLDERS_FILE, 'utf-8'));
  } catch {
    return ['Egocentric', 'Call Center OTS', 'Healthcare NDA'];
  }
}

function writeFolders(folders) {
  fs.writeFileSync(FOLDERS_FILE, JSON.stringify(folders, null, 2));
}

function readContracts() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeContracts(contracts) {
  fs.writeFileSync(DB_FILE, JSON.stringify(contracts, null, 2));
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// List folders
app.get('/api/folders', (req, res) => {
  res.json(readFolders());
});

// Create folder
app.post('/api/folders', (req, res) => {
  const name = (req.body?.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Folder name is required' });
  const folders = readFolders();
  if (!folders.includes(name)) {
    folders.push(name);
    writeFolders(folders);
  }
  res.status(201).json(folders);
});

// List all contracts
app.get('/api/contracts', (req, res) => {
  const contracts = readContracts();
  res.json(contracts.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
});

// Create or update a contract
app.post('/api/contracts', (req, res) => {
  const { id, agreementType, folder, formData } = req.body;
  const contracts = readContracts();
  const now = new Date().toISOString();

  if (id) {
    const idx = contracts.findIndex((c) => c.id === id);
    if (idx !== -1) {
      contracts[idx] = {
        ...contracts[idx],
        agreementType: agreementType || contracts[idx].agreementType,
        folder: folder || contracts[idx].folder || 'Egocentric',
        formData: formData || contracts[idx].formData,
        updatedAt: now,
      };
      writeContracts(contracts);
      return res.json(contracts[idx]);
    }
  }

  const newContract = {
    id: crypto.randomUUID(),
    agreementType: agreementType || 'nda',
    folder: folder || 'Egocentric',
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
  writeContracts(contracts);
  res.status(201).json(newContract);
});

// Delete a contract
app.delete('/api/contracts/:id', (req, res) => {
  const contracts = readContracts();
  const filtered = contracts.filter((c) => c.id !== req.params.id);
  writeContracts(filtered);
  res.json({ ok: true });
});

// Send contract for signature
app.post('/api/contracts/:id/send', async (req, res) => {
  const { email } = req.body;
  const contracts = readContracts();
  const idx = contracts.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Contract not found' });
  }

  const contract = contracts[idx];
  const recipientEmail = (email || contract.formData?.noticeEmail || '').trim();
  if (!recipientEmail) {
    return res.status(400).json({ error: 'Vendor email is required' });
  }

  const token = contract.signToken || crypto.randomBytes(24).toString('hex');
  const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const signingUrl = `${appUrl}/sign/${token}`;

  contract.signToken = token;
  contract.status = contract.status === 'signed' ? 'signed' : 'sent';
  contract.sentTo = recipientEmail;
  contract.sentAt = new Date().toISOString();
  contract.updatedAt = new Date().toISOString();
  contracts[idx] = contract;
  writeContracts(contracts);

  let emailSent = false;
  let emailError = null;

  if (process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_USER !== 'your-email@gmail.com') {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const docTitle =
        contract.agreementType === 'dataSupply'
          ? 'Egocentric Data Supply Agreement'
          : 'Mutual Confidentiality and Nondisclosure Agreement';

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: recipientEmail,
        subject: `Action Required: Please sign ${docTitle} — Vijetha Softwares`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1d1a;">
            <div style="background: #12382b; color: #fff; padding: 18px 24px; border-radius: 8px 8px 0 0;">
              <h2 style="margin: 0; font-size: 18px;">Vijetha Softwares Private Limited</h2>
            </div>
            <div style="border: 1px solid #e5e3dc; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
              <p>Hello ${contract.formData?.legalName || 'Vendor'},</p>
              <p>You have been invited to review and sign the <strong>${docTitle}</strong> with Vijetha Softwares Private Limited.</p>
              <p style="margin: 24px 0;">
                <a href="${signingUrl}" style="background: #144d39; color: #ffffff; padding: 12px 22px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Review &amp; Sign Agreement
                </a>
              </p>
              <p style="font-size: 12px; color: #5c615c;">Or copy this link into your browser:<br/>${signingUrl}</p>
            </div>
          </div>
        `,
      });
      emailSent = true;
    } catch (err) {
      emailError = err.message;
    }
  }

  res.json({
    contract,
    signingUrl,
    emailSent,
    emailError,
  });
});

// Get contract by signing token (public vendor portal)
app.get('/api/sign/:token', (req, res) => {
  const contracts = readContracts();
  const contract = contracts.find((c) => c.signToken === req.params.token);
  if (!contract) {
    return res.status(404).json({ error: 'Invalid or expired signing link' });
  }
  res.json(contract);
});

// Submit signature & optional stamp
app.post('/api/sign/:token', (req, res) => {
  const { signatureImage, stampImage, signerName, signerCapacity, signerPlace, signerDate } = req.body;
  const contracts = readContracts();
  const idx = contracts.findIndex((c) => c.signToken === req.params.token);
  if (idx === -1) {
    return res.status(404).json({ error: 'Invalid or expired signing link' });
  }
  if (!signatureImage || !signerName) {
    return res.status(400).json({ error: 'Signature and signatory name are required' });
  }

  const now = new Date().toISOString();
  contracts[idx].status = 'signed';
  contracts[idx].signedAt = now;
  contracts[idx].updatedAt = now;
  contracts[idx].signatureData = {
    signatureImage,
    stampImage: stampImage || null,
    signerName,
    signerCapacity: signerCapacity || '',
    signerPlace: signerPlace || '',
    signerDate: signerDate || new Date().toLocaleDateString('en-IN'),
  };
  writeContracts(contracts);

  // Notify CSO & CEO with a copy of the signed contract link
  if (process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_USER !== 'your-email@gmail.com') {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
      const signedUrl = `${appUrl}/sign/${contracts[idx].signToken}`;
      const vendorName = contracts[idx].formData?.legalName || 'Vendor';
      const folderName = contracts[idx].folder || 'General';
      const docTitle =
        contracts[idx].agreementType === 'dataSupply'
          ? 'Egocentric Data Supply Agreement'
          : 'Mutual Confidentiality and Nondisclosure Agreement';

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: 'cso@vijethasoftwares.com, ceo@vijethasoftwares.com',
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
      console.error('Failed to send signed copy to CSO/CEO:', err.message);
    }
  }

  res.json(contracts[idx]);
});

// Serve frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Vijetha Contract Studio server running on http://localhost:${PORT}`);
});
