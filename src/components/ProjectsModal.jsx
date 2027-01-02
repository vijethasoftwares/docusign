import React, { useState, useEffect } from 'react';
import { X, Plus, FileCheck } from 'lucide-react';

export default function ProjectsModal({ folders, onClose, onSelectVendorForContract }) {
  const [projects, setProjects] = useState([]);
  const [clientName, setClientName] = useState('');
  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState(folders[0] || 'Egocentric');
  const [projectType, setProjectType] = useState('OTS Dataset');
  const [quantityHours, setQuantityHours] = useState('400000');
  const [dataRequirements, setDataRequirements] = useState('');
  const [termsAndConditions, setTermsAndConditions] = useState('');
  const [sendEmails, setSendEmails] = useState('');
  const [sendingRfqFor, setSendingRfqFor] = useState(null);
  const [rfqLinkResult, setRfqLinkResult] = useState(null);

  const [activeProjectId, setActiveProjectId] = useState(null);
  const [vendorName, setVendorName] = useState('');
  const [vendorEmail, setVendorEmail] = useState('');
  const [quotedRate, setQuotedRate] = useState('');

  const loadProjects = () => {
    fetch('/api/projects')
      .then((r) => (r.ok ? r.json() : []))
      .then(setProjects)
      .catch(() => {});
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const createProject = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientName,
        title,
        folder,
        projectType,
        quantityHours,
        dataRequirements,
        termsAndConditions,
      }),
    });
    if (res.ok) {
      setClientName('');
      setTitle('');
      setDataRequirements('');
      setTermsAndConditions('');
      loadProjects();
    }
  };

  const handleSendRfq = async (projectId) => {
    const res = await fetch(`/api/projects/${projectId}/send-rfq`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emails: sendEmails }),
    });
    if (res.ok) {
      const data = await res.json();
      setRfqLinkResult(data);
      setSendEmails('');
    }
  };

  const addRfq = async (projectId) => {
    if (!vendorName.trim() || !vendorEmail.trim()) return;
    const res = await fetch(`/api/projects/${projectId}/rfq`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vendorName, vendorEmail, quotedRate }),
    });
    if (res.ok) {
      setVendorName('');
      setVendorEmail('');
      setQuotedRate('');
      setActiveProjectId(null);
      loadProjects();
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="form-card" style={{ width: '100%', maxWidth: 720, maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="form-section-header">
          <h2 className="form-section-title">Projects, RFQs &amp; RFPs</h2>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={createProject} style={{ background: '#f7f6f2', padding: 14, borderRadius: 8, marginBottom: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>
            Create New Project (OTS Dataset → RFQ | Live Audio / Egocentric → RFP)
          </div>
          <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 8 }}>
            <div>
              <label className="field-label">Project Title *</label>
              <input type="text" className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Q1 Egocentric Capture" required />
            </div>
            <div>
              <label className="field-label">Client Name</label>
              <input type="text" className="field-input" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client / Partner" />
            </div>
          </div>
          <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 8 }}>
            <div>
              <label className="field-label">Project Type (sets RFQ / RFP)</label>
              <select className="field-select" value={projectType} onChange={(e) => setProjectType(e.target.value)}>
                <option value="OTS Dataset">OTS Dataset (RFQ)</option>
                <option value="Live Audio Collection">Live Audio Collection (RFP)</option>
                <option value="Egocentric">Egocentric (RFP)</option>
              </select>
            </div>
            <div>
              <label className="field-label">Quantity (Approved Rec Hours)</label>
              <input type="number" className="field-input" value={quantityHours} onChange={(e) => setQuantityHours(e.target.value)} placeholder="e.g. 400000" />
            </div>
            <div>
              <label className="field-label">Folder</label>
              <select className="field-select" value={folder} onChange={(e) => setFolder(e.target.value)}>
                {folders.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
          <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 8 }}>
            <div>
              <label className="field-label">Data Requirements (what we are looking for)</label>
              <textarea className="field-textarea" style={{ minHeight: 54 }} value={dataRequirements} onChange={(e) => setDataRequirements(e.target.value)} placeholder="e.g. 720p+ first-person video, 30fps, original audio..." />
            </div>
            <div>
              <label className="field-label">Terms &amp; Conditions</label>
              <textarea className="field-textarea" style={{ minHeight: 54 }} value={termsAndConditions} onChange={(e) => setTermsAndConditions(e.target.value)} placeholder="e.g. Non-exclusive commercial rights, 15-day QC..." />
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Plus size={14} /> Create Project
          </button>
        </form>

        {projects.length === 0 ? (
          <p style={{ fontSize: 13, color: '#7e837e' }}>No projects yet. Create one above to track RFQs and vendor quotes.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {projects.map((p) => (
              <div key={p.id} style={{ border: '1px solid #e5e3dc', borderRadius: 8, padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div>
                    <span className="preview-badge" style={{ marginRight: 6 }}>{p.projectId}</span>
                    <span className="preview-badge" style={{ marginRight: 8, background: '#e6f0ec', color: '#144d39' }}>
                      {p.releaseType || 'RFQ'}
                    </span>
                    <strong>{p.title}</strong> {p.clientName && <span style={{ color: '#5c615c', fontSize: 13 }}>• {p.clientName}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() => setSendingRfqFor(sendingRfqFor === p.id ? null : p.id)}
                    >
                      Send {p.releaseType || 'RFQ'} to Vendors
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() => setActiveProjectId(activeProjectId === p.id ? null : p.id)}
                    >
                      + Add {p.releaseType === 'RFP' ? 'RFP Proposal' : 'RFQ Quote'}
                    </button>
                  </div>
                </div>

                {sendingRfqFor === p.id && (
                  <div style={{ background: '#edf7f1', padding: 10, borderRadius: 6, marginBottom: 10, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="field-input"
                      style={{ flex: 1, minWidth: 220 }}
                      placeholder="Vendor emails (comma-separated) or leave blank to get link"
                      value={sendEmails}
                      onChange={(e) => setSendEmails(e.target.value)}
                    />
                    <button type="button" className="btn-primary" style={{ padding: '7px 12px' }} onClick={() => handleSendRfq(p.id)}>
                      Send / Get Link
                    </button>
                    {rfqLinkResult && (
                      <div style={{ width: '100%', fontSize: 12, color: '#12382b' }}>
                        Link: <code>{rfqLinkResult.rfqUrl}</code> (Emailed: {rfqLinkResult.sentCount}/{rfqLinkResult.totalEmails})
                      </div>
                    )}
                  </div>
                )}

                {activeProjectId === p.id && (
                  <div style={{ background: '#f7f6f2', padding: 10, borderRadius: 6, marginBottom: 10, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end' }}>
                    <input type="text" className="field-input" style={{ flex: 1, minWidth: 140 }} placeholder="Vendor Name" value={vendorName} onChange={(e) => setVendorName(e.target.value)} />
                    <input type="email" className="field-input" style={{ flex: 1, minWidth: 160 }} placeholder="Vendor Email" value={vendorEmail} onChange={(e) => setVendorEmail(e.target.value)} />
                    <input type="number" className="field-input" style={{ width: 110 }} placeholder="Rate (INR/hr)" value={quotedRate} onChange={(e) => setQuotedRate(e.target.value)} />
                    <button type="button" className="btn-primary" style={{ padding: '7px 12px' }} onClick={() => addRfq(p.id)}>Save Quote</button>
                  </div>
                )}

                {(p.rfqs || []).length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                    {p.rfqs.map((r) => (
                      <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, background: '#fcfbf9', padding: '6px 10px', borderRadius: 6, border: '1px solid #eceae4' }}>
                        <div>
                          <strong>{r.vendorName}</strong> ({r.vendorEmail}) {r.quotedRate && `• INR ${r.quotedRate}/hr`}
                        </div>
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ padding: '4px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                          onClick={() => {
                            onSelectVendorForContract({
                              projectId: p.projectId,
                              folder: p.folder,
                              vendorName: r.vendorName,
                              vendorEmail: r.vendorEmail,
                              quotedRate: r.quotedRate,
                            });
                            onClose();
                          }}
                        >
                          <FileCheck size={13} /> Prepare Contract &amp; NDA
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
