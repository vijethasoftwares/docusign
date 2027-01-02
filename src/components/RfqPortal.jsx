import React, { useEffect, useState } from 'react';

export default function RfqPortal({ token }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [vendorPhone, setVendorPhone] = useState('');
  const [vendorEmail, setVendorEmail] = useState('');
  const [quotedRate, setQuotedRate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/rfq/${token}`)
      .then((r) => {
        if (!r.ok) throw new Error('Invalid or expired RFQ/RFP link.');
        return r.json();
      })
      .then((data) => {
        setProject(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/rfq/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorName,
          vendorPhone,
          vendorEmail,
          quotedRate,
          notes,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to submit quote');
      }
      setSubmitted(true);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ padding: 48, textAlign: 'center' }}>Loading {token ? 'RFQ/RFP' : ''}...</div>;
  if (error || !project) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <h2>Link Unavailable</h2>
        <p style={{ color: '#5c615c' }}>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <nav className="navbar">
        <div className="nav-brand">
          <img src="/logo.png" alt="Vijetha Softwares" style={{ height: 36, width: 'auto', borderRadius: 4 }} />
          <div className="nav-title-group">
            <span className="nav-title">Vijetha Softwares</span>
            <span className="nav-subtitle">Vendor {project.releaseType || 'RFQ'} Portal</span>
          </div>
        </div>
      </nav>

      <main className="studio-container" style={{ maxWidth: 820 }}>
        <div className="form-card" style={{ marginBottom: 20 }}>
          <div className="form-section-header">
            <h1 className="form-section-title">
              {project.releaseType === 'RFP' ? 'Request for Proposal (RFP)' : 'Request for Quotation (RFQ)'}: {project.title}
            </h1>
            <span className="preview-badge">{project.projectId}</span>
          </div>

          <div style={{ background: '#f7f6f2', border: '1px solid #e5e3dc', borderRadius: 8, padding: 16, marginBottom: 18, fontSize: 13.5, lineHeight: 1.55 }}>
            <div><strong>Project Type:</strong> {project.projectType}</div>
            <div><strong>Quantity:</strong> {project.quantityHours ? `${Number(project.quantityHours).toLocaleString('en-IN')} Approved Recording Hours` : 'As specified'}</div>
            {project.dataRequirements && (
              <div style={{ marginTop: 8 }}>
                <strong>Data Requirements:</strong>
                <div style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{project.dataRequirements}</div>
              </div>
            )}
            {project.termsAndConditions && (
              <div style={{ marginTop: 8 }}>
                <strong>Terms &amp; Conditions:</strong>
                <div style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{project.termsAndConditions}</div>
              </div>
            )}
          </div>

          {submitted ? (
            <div style={{ background: '#edf7f1', border: '1px solid #a7d7bc', borderRadius: 8, padding: 16, color: '#12382b' }}>
              <strong>Quote Submitted!</strong> Thank you, {vendorName}. Our team at Vijetha Softwares will review your rate of <strong>INR {quotedRate} / approved rec hour</strong> and send the Contract &amp; NDA if selected.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h2 className="form-section-title" style={{ fontSize: 18, marginBottom: 12 }}>Submit Your Quote / Proposal</h2>
              <div className="field-group field-row">
                <div>
                  <label className="field-label">Vendor / Company Name *</label>
                  <input type="text" className="field-input" value={vendorName} onChange={(e) => setVendorName(e.target.value)} required />
                </div>
                <div>
                  <label className="field-label">Phone Number *</label>
                  <input type="tel" className="field-input" value={vendorPhone} onChange={(e) => setVendorPhone(e.target.value)} required />
                </div>
              </div>
              <div className="field-group field-row">
                <div>
                  <label className="field-label">Email ID *</label>
                  <input type="email" className="field-input" value={vendorEmail} onChange={(e) => setVendorEmail(e.target.value)} required />
                </div>
                <div>
                  <label className="field-label">Quoted Price (INR / Per Approved Rec Hour) *</label>
                  <input type="number" className="field-input" value={quotedRate} onChange={(e) => setQuotedRate(e.target.value)} placeholder="e.g. 50" required />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Additional Notes / Delivery Timeline</label>
                <textarea className="field-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Mention sample availability, delivery timeline, etc." />
              </div>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Quote'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
