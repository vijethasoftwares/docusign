import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Download } from 'lucide-react';

export default function SettingsModal({ onClose, onSaved }) {
  const [emails, setEmails] = useState(['cso@vijethasoftwares.com', 'ceo@vijethasoftwares.com']);
  const [newEmail, setNewEmail] = useState('');
  const [vijethaSignatory, setVijethaSignatory] = useState('');
  const [vijethaDesignation, setVijethaDesignation] = useState('');
  const [vijethaSignatureImage, setVijethaSignatureImage] = useState(null);
  const [vijethaStampImage, setVijethaStampImage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.signedCopyEmails) setEmails(data.signedCopyEmails);
        setVijethaSignatory(data.vijethaSignatory || '');
        setVijethaDesignation(data.vijethaDesignation || '');
        setVijethaSignatureImage(data.vijethaSignatureImage || null);
        setVijethaStampImage(data.vijethaStampImage || null);
      })
      .catch(() => {});
  }, []);

  const addEmail = () => {
    const trimmed = newEmail.trim();
    if (!trimmed || emails.includes(trimmed)) return;
    setEmails([...emails, trimmed]);
    setNewEmail('');
  };

  const removeEmail = (em) => {
    setEmails(emails.filter((e) => e !== em));
  };

  const handleFile = (setter) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setter(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signedCopyEmails: emails,
          vijethaSignatory,
          vijethaDesignation,
          vijethaSignatureImage,
          vijethaStampImage,
        }),
      });
      if (res.ok) {
        onSaved && onSaved(await res.json());
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleBackupAndCleanup = async (clearAfterExport) => {
    if (clearAfterExport && !window.confirm('Download all contracts & projects and CLEAR the database?')) {
      return;
    }
    const res = await fetch('/api/cleanup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clearAfterExport }),
    });
    if (!res.ok) return;
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vijetha-contracts-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    if (clearAfterExport) {
      window.location.reload();
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="form-card" style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="form-section-header">
          <h2 className="form-section-title">Workspace Settings</h2>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        <div className="field-group">
          <label className="field-label">Signed Copy Recipients (auto-emailed when vendor signs)</label>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              type="email"
              className="field-input"
              placeholder="email@vijethasoftwares.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <button type="button" className="btn-outline" onClick={addEmail} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Plus size={14} /> Add
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {emails.map((em) => (
              <span key={em} style={{ background: '#f5f9f7', border: '1px solid #d8d5cc', borderRadius: 16, padding: '4px 10px', fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {em}
                <button type="button" onClick={() => removeEmail(em)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#7e837e' }}>
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="field-group field-row">
          <div>
            <label className="field-label">Vijetha Default Signatory</label>
            <input type="text" className="field-input" value={vijethaSignatory} onChange={(e) => setVijethaSignatory(e.target.value)} placeholder="Name" />
          </div>
          <div>
            <label className="field-label">Designation</label>
            <input type="text" className="field-input" value={vijethaDesignation} onChange={(e) => setVijethaDesignation(e.target.value)} placeholder="e.g. Director" />
          </div>
        </div>

        <div className="field-group field-row">
          <div>
            <label className="field-label">Vijetha Signature Image</label>
            <input type="file" accept="image/*" onChange={handleFile(setVijethaSignatureImage)} />
            {vijethaSignatureImage && <img src={vijethaSignatureImage} alt="Vijetha Sig" style={{ maxHeight: 48, marginTop: 6 }} />}
          </div>
          <div>
            <label className="field-label">Vijetha Company Stamp</label>
            <input type="file" accept="image/*" onChange={handleFile(setVijethaStampImage)} />
            {vijethaStampImage && <img src={vijethaStampImage} alt="Vijetha Stamp" style={{ maxHeight: 54, marginTop: 6 }} />}
          </div>
        </div>

        <div style={{ borderTop: '1px solid #e5e3dc', paddingTop: 14, marginTop: 14, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn-outline" onClick={() => handleBackupAndCleanup(false)} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
              <Download size={14} /> Download All
            </button>
            <button type="button" className="btn-outline" onClick={() => handleBackupAndCleanup(true)} style={{ color: '#9e2a2b', borderColor: '#e5b8b8', fontSize: 12.5 }}>
              Download &amp; Clean Up
            </button>
          </div>
          <button type="button" className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
