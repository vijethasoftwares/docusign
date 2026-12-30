import React, { useEffect, useState } from 'react';
import SignaturePad from './SignaturePad';
import { getNdaSections, getDataSupplySections, getCustomSections, AGREEMENT_TYPES } from '../data/contracts';

function RenderPart({ part }) {
  if (part.placeholder) {
    return part.value ? <span>{part.value}</span> : <span className="doc-placeholder">{part.placeholder}</span>;
  }
  return (part.text || '').split('\n').map((line, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </React.Fragment>
  ));
}

export default function SignPortal({ token }) {
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [signatureImage, setSignatureImage] = useState(null);
  const [stampImage, setStampImage] = useState(null);
  const [signerName, setSignerName] = useState('');
  const [signerCapacity, setSignerCapacity] = useState('');
  const [signerPlace, setSignerPlace] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/sign/${token}`)
      .then((res) => {
        if (!res.ok) throw new Error('Invalid or expired signing link.');
        return res.json();
      })
      .then((data) => {
        setContract(data);
        setSignerName(data.formData?.vendorSignatory || data.formData?.legalName || '');
        setSignerCapacity(data.formData?.vendorCapacity || data.formData?.vendorType || '');
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [token]);

  const handleStampUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setStampImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!signatureImage) {
      alert('Please draw your signature first.');
      return;
    }
    if (!signerName.trim()) {
      alert('Please enter your full name.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/sign/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signatureImage,
          stampImage,
          signerName: signerName.trim(),
          signerCapacity: signerCapacity.trim(),
          signerPlace: signerPlace.trim(),
          signerDate: new Date().toLocaleDateString('en-IN'),
        }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || 'Failed to submit signature');
      setContract(updated);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 48, textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>Loading agreement...</div>;
  }

  if (error || !contract) {
    return (
      <div style={{ padding: 48, textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
        <h2>Link Unavailable</h2>
        <p style={{ color: '#5c615c' }}>{error || 'Contract not found.'}</p>
      </div>
    );
  }

  const mainSections =
    contract.agreementType === 'dataSupply'
      ? getDataSupplySections(contract.formData || {})
      : contract.agreementType === 'custom'
      ? getCustomSections(contract.formData || {})
      : getNdaSections(contract.formData || {});
  const ndaSections =
    contract.includeNda && contract.agreementType !== 'nda'
      ? getNdaSections(contract.formData || {})
      : [];
  const sections = [...mainSections, ...ndaSections];
  const vDefaults = contract.vijethaDefaults || {};
  const meta = AGREEMENT_TYPES[contract.agreementType] || AGREEMENT_TYPES.nda;
  const isSigned = contract.status === 'signed' && contract.signatureData;

  return (
    <div>
      <nav className="navbar">
        <div className="nav-brand">
          <img src="/logo.png" alt="Vijetha Softwares" style={{ height: 36, width: 'auto', borderRadius: 4 }} />
          <div className="nav-title-group">
            <span className="nav-title">Vijetha Softwares</span>
            <span className="nav-subtitle">Vendor Signing Portal</span>
          </div>
        </div>
        <div className="nav-actions">
          <button type="button" className="btn-new-vendor" onClick={() => window.print()}>
            Print / Save PDF
          </button>
        </div>
      </nav>

      <main className="studio-container" style={{ maxWidth: 960 }}>
        {isSigned ? (
          <div
            style={{
              background: '#edf7f1',
              border: '1px solid #a7d7bc',
              borderRadius: 10,
              padding: '16px 20px',
              marginBottom: 24,
              color: '#12382b',
            }}
          >
            <strong>Agreement Signed!</strong> Signed by {contract.signatureData.signerName} on{' '}
            {contract.signatureData.signerDate}. You may print or save a PDF copy using the button above.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="form-card" style={{ marginBottom: 24 }}>
            <div className="form-section-header">
              <h2 className="form-section-title">Sign {meta.title}</h2>
              <span className="preview-badge">{isSigned ? 'SIGNED' : 'AWAITING SIGNATURE'}</span>
            </div>
            <p className="agreement-desc">
              Please review the full agreement below, draw your signature, optionally upload your company stamp/seal, and submit.
            </p>

            <div className="field-row" style={{ marginBottom: 14 }}>
              <div>
                <label className="field-label">Signatory Name *</label>
                <input
                  type="text"
                  className="field-input"
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="field-label">Capacity / Title</label>
                <input
                  type="text"
                  className="field-input"
                  value={signerCapacity}
                  onChange={(e) => setSignerCapacity(e.target.value)}
                  placeholder="e.g. Director / Proprietor"
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Place</label>
              <input
                type="text"
                className="field-input"
                value={signerPlace}
                onChange={(e) => setSignerPlace(e.target.value)}
                placeholder="City, State"
              />
            </div>

            <div className="field-group">
              <label className="field-label">Signature *</label>
              <SignaturePad onChange={setSignatureImage} />
            </div>

            <div className="field-group">
              <label className="field-label">Company Stamp / Seal (optional)</label>
              <input type="file" accept="image/*" onChange={handleStampUpload} />
              {stampImage && (
                <div style={{ marginTop: 8 }}>
                  <img src={stampImage} alt="Stamp preview" style={{ maxHeight: 70, border: '1px solid #e5e3dc', borderRadius: 4 }} />
                </div>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Sign & Submit Agreement'}
            </button>
          </form>
        )}

        <div className="preview-viewport" style={{ maxHeight: 'none', borderRadius: 12 }}>
          {sections.map((sec) => (
            <article key={sec.id} className="doc-page">
              <div className="doc-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src="/logo.png" alt="Vijetha Logo" style={{ height: 28, width: 'auto', borderRadius: 2 }} />
                  <span>VIJETHA SOFTWARES</span>
                </div>
                <span>CONFIDENTIAL</span>
              </div>
              {sec.tag && <div className="doc-section-tag">{sec.tag}</div>}
              {sec.title && <h1 className="doc-title">{sec.title}</h1>}
              {sec.blocks.map((block, idx) => {
                if (block.type === 'h2') return <h2 key={idx} className="doc-h2">{block.text}</h2>;
                if (block.type === 'p') {
                  return (
                    <p key={idx} className="doc-p">
                      {block.parts.map((part, pIdx) => <RenderPart key={pIdx} part={part} />)}
                    </p>
                  );
                }
                if (block.type === 'signatures') {
                  return (
                    <div key={idx} className="doc-signatures-grid">
                      <div className="doc-sig-block">
                        <p><strong><RenderPart part={block.left.heading} /></strong></p>
                        {vDefaults.vijethaSignatureImage || vDefaults.vijethaStampImage ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '10px 0' }}>
                            {vDefaults.vijethaSignatureImage && (
                              <img src={vDefaults.vijethaSignatureImage} alt="Vijetha Signature" style={{ maxHeight: 54 }} />
                            )}
                            {vDefaults.vijethaStampImage && (
                              <img src={vDefaults.vijethaStampImage} alt="Vijetha Stamp" style={{ maxHeight: 64 }} />
                            )}
                          </div>
                        ) : (
                          <div className="doc-sig-line" />
                        )}
                        <p>Name {vDefaults.vijethaSignatory || <RenderPart part={block.left.name} />}</p>
                        <p>{block.left.roleLabel} {vDefaults.vijethaDesignation || <RenderPart part={block.left.roleValue} />}</p>
                        <p>Date {isSigned ? contract.signatureData.signerDate : '______________________'}</p>
                      </div>
                      <div className="doc-sig-block">
                        <p><strong><RenderPart part={block.right.heading} /></strong></p>
                        {isSigned ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '10px 0' }}>
                            <img src={contract.signatureData.signatureImage} alt="Vendor Signature" style={{ maxHeight: 54 }} />
                            {contract.signatureData.stampImage && (
                              <img src={contract.signatureData.stampImage} alt="Vendor Stamp" style={{ maxHeight: 64 }} />
                            )}
                          </div>
                        ) : (
                          <div className="doc-sig-line" />
                        )}
                        <p>Name {isSigned ? contract.signatureData.signerName : <RenderPart part={block.right.name} />}</p>
                        <p>{block.right.roleLabel} {isSigned ? contract.signatureData.signerCapacity : <RenderPart part={block.right.roleValue} />}</p>
                        {isSigned && contract.signatureData.signerPlace && <p>Place: {contract.signatureData.signerPlace}</p>}
                        <p>Date {isSigned ? contract.signatureData.signerDate : '______________________'}</p>
                      </div>
                    </div>
                  );
                }
                return null;
              })}
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
