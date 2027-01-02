import React, { useState, useRef, useEffect } from 'react';
import {
  Shield,
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Send,
  Save,
  Copy,
  Check,
  Users,
  Trash2,
  Settings,
  Briefcase,
} from 'lucide-react';
import {
  AGREEMENT_TYPES,
  getNdaSections,
  getDataSupplySections,
  getCustomSections,
  formatINR,
} from './data/contracts';
import { exportContractToWord } from './utils/exportDocx';
import SignPortal from './components/SignPortal';
import RfqPortal from './components/RfqPortal';
import SettingsModal from './components/SettingsModal';
import ProjectsModal from './components/ProjectsModal';

const INITIAL_FORM = {
  legalName: '',
  vendorType: 'Individual',
  noticeEmail: '',
  phone: '',
  fullAddress: '',
  effectiveDate: '',
  courtLocation: 'Vijayawada, Andhra Pradesh',
  regNumber: '',
  panNumber: '',
  gstinNumber: '',
  vendorSignatory: '',
  vendorCapacity: '',
  vijethaEmail: '',
  vijethaSignatory: '',
  vijethaDesignation: '',
  // Egocentric Data Supply pricing & payment terms
  unitRate: 50,
  batchHours: 20000,
  batchCount: 20,
  stage1Pct: 10,
  stage1Timeline: 'On Valid Delivery under clause 4.3',
  stage2Pct: 30,
  stage2Timeline: '2-3 Working Days after Valid Delivery',
  stage3Pct: 60,
  stage3Timeline: '3-5 Working Days after final QC report',
  uploadDays: 7,
  qcDays: 15,
  replaceDays: 2,
  refundDays: 7,
  lateChargeUsd: 20,
  // Custom / From-scratch contract
  customTitle: '',
  customBody: '',
};

function RenderPart({ part }) {
  if (part.placeholder) {
    if (part.value) return <span>{part.value}</span>;
    return <span className="doc-placeholder">{part.placeholder}</span>;
  }
  const lines = (part.text || '').split('\n');
  return (
    <>
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </React.Fragment>
      ))}
    </>
  );
}

export default function App() {
  // Check if we are on the public vendor signing route /sign/:token or /rfq/:token
  const pathMatch = window.location.pathname.match(/^\/sign\/([a-zA-Z0-9]+)$/);
  if (pathMatch) {
    return <SignPortal token={pathMatch[1]} />;
  }
  const rfqMatch = window.location.pathname.match(/^\/rfq\/([a-zA-Z0-9]+)$/);
  if (rfqMatch) {
    return <RfqPortal token={rfqMatch[1]} />;
  }

  const [agreementType, setAgreementType] = useState('nda');
  const [folders, setFolders] = useState(['Egocentric', 'Call Center OTS', 'Healthcare NDA']);
  const [selectedFolder, setSelectedFolder] = useState('Egocentric');
  const [activeFolderFilter, setActiveFolderFilter] = useState('All');
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [currentContractId, setCurrentContractId] = useState(null);
  const [currentStatus, setCurrentStatus] = useState('draft');
  const [signatureData, setSignatureData] = useState(null);
  const [savedContracts, setSavedContracts] = useState([]);
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [directEditMode, setDirectEditMode] = useState(false);
  const [showVendorsList, setShowVendorsList] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const [projectId, setProjectId] = useState(null);
  const [includeNda, setIncludeNda] = useState(true);

  const [openAgreementDetails, setOpenAgreementDetails] = useState(true);
  const [openPricingDetails, setOpenPricingDetails] = useState(true);
  const [openRegDetails, setOpenRegDetails] = useState(false);
  const [openVijethaDetails, setOpenVijethaDetails] = useState(false);
  const [activeSection, setActiveSection] = useState(1);
  const [isEditingDoc, setIsEditingDoc] = useState(false);

  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const sectionRefs = useRef({});
  const viewportRef = useRef(null);

  const fetchContracts = async () => {
    try {
      const [cRes, fRes, tRes] = await Promise.all([
        fetch('/api/contracts'),
        fetch('/api/folders'),
        fetch('/api/templates'),
      ]);
      if (cRes.ok) setSavedContracts(await cRes.json());
      if (fRes.ok) setFolders(await fRes.json());
      if (tRes.ok) setSavedTemplates(await tRes.json());
    } catch {
      // Backend might not be running in static-only preview
    }
  };

  const handleSaveAsTemplate = async () => {
    const name = window.prompt('Template name (e.g. Call Center OTS - 30 Day Cycle):');
    if (!name || !name.trim()) return;
    const res = await fetch('/api/templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        agreementType,
        folder: selectedFolder,
        formData,
      }),
    });
    if (res.ok) {
      await fetchContracts();
      alert(`Template "${name.trim()}" saved! Terms & payment cycle are preserved.`);
    }
  };

  const handleLoadTemplate = (tplId) => {
    const tpl = savedTemplates.find((t) => t.id === tplId);
    if (!tpl) return;
    setAgreementType(tpl.agreementType || 'custom');
    setSelectedFolder(tpl.folder || 'Egocentric');
    setFormData((prev) => ({
      ...INITIAL_FORM,
      ...(tpl.formData || {}),
      // Keep current vendor details if already typed
      legalName: prev.legalName,
      noticeEmail: prev.noticeEmail,
      phone: prev.phone,
      fullAddress: prev.fullAddress,
      panNumber: prev.panNumber,
      effectiveDate: prev.effectiveDate,
    }));
  };

  const handleCreateFolder = async () => {
    const name = window.prompt('Enter new folder name (e.g. Call Center OTS):');
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });
      if (res.ok) {
        const updated = await res.json();
        setFolders(updated);
      } else {
        setFolders((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
      }
    } catch {
      setFolders((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    }
    setSelectedFolder(trimmed);
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const sections =
    agreementType === 'nda'
      ? getNdaSections(formData)
      : agreementType === 'dataSupply'
      ? getDataSupplySections(formData)
      : getCustomSections(formData);

  const totalSections = sections.length;

  const updateField = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleNewVendor = () => {
    setCurrentContractId(null);
    setProjectId(null);
    setCurrentStatus('draft');
    setSignatureData(null);
    setSendResult(null);
    setFormData(INITIAL_FORM);
    setActiveSection(1);
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLoadContract = (c) => {
    setCurrentContractId(c.id);
    setAgreementType(c.agreementType || 'nda');
    setSelectedFolder(c.folder || 'Egocentric');
    setFormData({ ...INITIAL_FORM, ...(c.formData || {}) });
    setCurrentStatus(c.status || 'draft');
    setSignatureData(c.signatureData || null);
    setSendResult(null);
    setShowVendorsList(false);
    setActiveSection(1);
  };

  const handleDeleteContract = async (id, e) => {
    e.stopPropagation();
    await fetch(`/api/contracts/${id}`, { method: 'DELETE' });
    if (currentContractId === id) handleNewVendor();
    fetchContracts();
  };

  const saveContract = async () => {
    const res = await fetch('/api/contracts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: currentContractId,
        agreementType,
        folder: selectedFolder,
        projectId,
        includeNda,
        formData,
      }),
    });
    if (!res.ok) throw new Error('Failed to save contract');
    const saved = await res.json();
    setCurrentContractId(saved.id);
    setCurrentStatus(saved.status);
    fetchContracts();
    return saved;
  };

  const handleSaveClick = async () => {
    try {
      await saveContract();
      alert('Vendor contract saved.');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSendForSignature = async () => {
    if (!formData.noticeEmail?.trim()) {
      alert('Please enter the Vendor Notice Email before sending.');
      return;
    }
    setSending(true);
    setSendResult(null);
    try {
      const saved = await saveContract();
      const res = await fetch(`/api/contracts/${saved.id}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.noticeEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send');
      setCurrentStatus(data.contract.status);
      setSendResult(data);
      fetchContracts();
    } catch (err) {
      alert(err.message);
    } finally {
      setSending(false);
    }
  };

  const copySigningLink = () => {
    if (!sendResult?.signingUrl) return;
    navigator.clipboard.writeText(sendResult.signingUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAgreementChange = (type) => {
    setAgreementType(type);
    setActiveSection(1);
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const jumpToSection = (num) => {
    const clamped = Math.max(1, Math.min(totalSections, num));
    setActiveSection(clamped);
    const el = sectionRefs.current[clamped];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeMeta = AGREEMENT_TYPES[agreementType];
  const batchPrice = (Number(formData.unitRate) || 0) * (Number(formData.batchHours) || 0);
  const maxBasePrice = batchPrice * (Number(formData.batchCount) || 0);

  return (
    <div>
      {/* Top Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <img src="/logo.png" alt="Vijetha Softwares" style={{ height: 36, width: 'auto', borderRadius: 4 }} />
          <div className="nav-title-group">
            <span className="nav-title">Vijetha Softwares</span>
            <span className="nav-subtitle">Private Limited</span>
          </div>
        </div>
        <div className="nav-actions">
          <button
            type="button"
            className="btn-new-vendor"
            onClick={() => setShowProjects(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Briefcase size={14} />
            Projects &amp; RFQs
          </button>
          <button
            type="button"
            className="btn-new-vendor"
            onClick={() => setShowVendorsList((v) => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Users size={14} />
            Vendors ({savedContracts.length})
          </button>
          <button
            type="button"
            className="btn-new-vendor"
            onClick={() => setShowSettings(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Settings size={14} />
            Settings
          </button>
          <button type="button" className="btn-new-vendor" onClick={handleNewVendor}>
            + New vendor
          </button>
        </div>
      </nav>

      {/* Saved Vendors Drawer */}
      {showVendorsList && (
        <div
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #e5e3dc',
            padding: '16px 28px',
          }}
        >
          <div style={{ maxWidth: 1360, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 14, marginRight: 6 }}>Saved Vendor Contracts</strong>
                {['All', ...folders].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setActiveFolderFilter(f)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 14,
                      fontSize: 12,
                      border: activeFolderFilter === f ? '1px solid #144d39' : '1px solid #e5e3dc',
                      background: activeFolderFilter === f ? '#144d39' : '#fff',
                      color: activeFolderFilter === f ? '#fff' : '#5c615c',
                      cursor: 'pointer',
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowVendorsList(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5c615c' }}
              >
                Close
              </button>
            </div>
            {savedContracts.filter((c) => activeFolderFilter === 'All' || (c.folder || 'Egocentric') === activeFolderFilter).length === 0 ? (
              <p style={{ fontSize: 13, color: '#7e837e', margin: 0 }}>
                No saved vendor contracts in this folder yet.
              </p>
            ) : (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {savedContracts
                  .filter((c) => activeFolderFilter === 'All' || (c.folder || 'Egocentric') === activeFolderFilter)
                  .map((c) => (
                  <div
                    key={c.id}
                    onClick={() => handleLoadContract(c)}
                    style={{
                      border: currentContractId === c.id ? '1.5px solid #144d39' : '1px solid #e5e3dc',
                      borderRadius: 8,
                      padding: '8px 12px',
                      cursor: 'pointer',
                      background: currentContractId === c.id ? '#f5f9f7' : '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      fontSize: 13,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{c.formData?.legalName || 'Unnamed Vendor'}</div>
                      <div style={{ fontSize: 11.5, color: '#5c615c' }}>
                        {c.agreementType === 'dataSupply' ? 'Data Supply' : 'Mutual NDA'} •{' '}
                        <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{c.status}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteContract(c.id, e)}
                      style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', padding: 2 }}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="studio-container">
        <header className="studio-header">
          <div>
            <h1 className="studio-title">Contract studio</h1>
            <p className="studio-subtitle">
              Choose an agreement, configure terms, and send to vendors for e-signature.
            </p>
          </div>
          <div className="header-buttons">
            <button
              type="button"
              className="btn-outline"
              onClick={handleSaveAsTemplate}
              title="Save current terms & payment cycle as a reusable template"
            >
              Save as Template
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={handleSaveClick}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Save size={15} /> Save
            </button>
            <button type="button" className="btn-outline" onClick={() => window.print()}>
              Print / Save PDF
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => exportContractToWord({ agreementType, formData, blank: false })}
            >
              Download Word
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleSendForSignature}
              disabled={sending}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Send size={15} /> {sending ? 'Sending...' : 'Send for Signature'}
            </button>
          </div>
        </header>

        {sendResult && (
          <div
            style={{
              background: '#edf7f1',
              border: '1px solid #a7d7bc',
              borderRadius: 10,
              padding: '12px 16px',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              fontSize: 13.5,
            }}
          >
            <div>
              <strong>Signing link ready!</strong>{' '}
              {sendResult.emailSent
                ? `Email sent to ${sendResult.contract.sentTo}.`
                : 'Share this link with the vendor to sign (configure SMTP in .env to auto-email):'}{' '}
              <code style={{ background: '#fff', padding: '2px 6px', borderRadius: 4 }}>
                {sendResult.signingUrl}
              </code>
            </div>
            <button
              type="button"
              className="btn-outline"
              onClick={copySigningLink}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px' }}
            >
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              {copiedLink ? 'Copied' : 'Copy link'}
            </button>
          </div>
        )}

        <div className="studio-grid">
          {/* Left Form Panel */}
          <section className="form-card">
            <p className="section-eyebrow">Agreement type</p>
            <div className="agreement-cards" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              <button
                type="button"
                className={`agreement-option ${agreementType === 'nda' ? 'active' : ''}`}
                onClick={() => handleAgreementChange('nda')}
              >
                <div className="agreement-option-top">
                  <Shield size={18} />
                  <span className="radio-dot">
                    {agreementType === 'nda' && <span className="radio-dot-inner" />}
                  </span>
                </div>
                <div className="agreement-option-title">Mutual NDA</div>
                <div className="agreement-option-sub">Healthcare samples</div>
              </button>

              <button
                type="button"
                className={`agreement-option ${agreementType === 'dataSupply' ? 'active' : ''}`}
                onClick={() => handleAgreementChange('dataSupply')}
              >
                <div className="agreement-option-top">
                  <FileText size={18} />
                  <span className="radio-dot">
                    {agreementType === 'dataSupply' && <span className="radio-dot-inner" />}
                  </span>
                </div>
                <div className="agreement-option-title">Data supply</div>
                <div className="agreement-option-sub">Egocentric video</div>
              </button>

              <button
                type="button"
                className={`agreement-option ${agreementType === 'custom' ? 'active' : ''}`}
                onClick={() => handleAgreementChange('custom')}
              >
                <div className="agreement-option-top">
                  <FileText size={18} />
                  <span className="radio-dot">
                    {agreementType === 'custom' && <span className="radio-dot-inner" />}
                  </span>
                </div>
                <div className="agreement-option-title">Custom</div>
                <div className="agreement-option-sub">From scratch</div>
              </button>
            </div>

            <p className="agreement-desc">{activeMeta.description}</p>

            {savedTemplates.length > 0 && (
              <div className="field-group">
                <label className="field-label" htmlFor="savedTemplateSelect">
                  Load saved template (keeps terms locked, only edit vendor info)
                </label>
                <select
                  id="savedTemplateSelect"
                  className="field-select"
                  defaultValue=""
                  onChange={(e) => e.target.value && handleLoadTemplate(e.target.value)}
                >
                  <option value="">-- Choose a saved template --</option>
                  {savedTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.folder})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Folder Selector */}
            <div className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                <label className="field-label" htmlFor="contractFolder" style={{ marginBottom: 0 }}>
                  Contract folder {projectId && <span className="preview-badge" style={{ marginLeft: 6 }}>{projectId}</span>}
                </label>
                <button
                  type="button"
                  onClick={handleCreateFolder}
                  style={{ background: 'none', border: 'none', color: '#144d39', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                >
                  + New folder
                </button>
              </div>
              <select
                id="contractFolder"
                className="field-select"
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
              >
                {folders.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            {agreementType !== 'nda' && (
              <div className="field-group" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  id="includeNda"
                  type="checkbox"
                  checked={includeNda}
                  onChange={(e) => setIncludeNda(e.target.checked)}
                />
                <label htmlFor="includeNda" style={{ fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
                  Include Mutual NDA with this contract (vendor signs both)
                </label>
              </div>
            )}

            {/* Vendor Details */}
            <div className="form-section-header">
              <h2 className="form-section-title">Vendor details</h2>
              <span className="required-hint">* Required</span>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="legalName">
                Legal name *
              </label>
              <input
                id="legalName"
                type="text"
                className="field-input"
                placeholder="Individual or registered entity"
                value={formData.legalName}
                onChange={updateField('legalName')}
              />
            </div>

            <div className="field-group field-row">
              <div>
                <label className="field-label" htmlFor="vendorType">
                  Vendor type
                </label>
                <select
                  id="vendorType"
                  className="field-select"
                  value={formData.vendorType}
                  onChange={updateField('vendorType')}
                >
                  <option value="Individual">Individual</option>
                  <option value="Company / Entity">Company / Entity</option>
                  <option value="Partnership">Partnership</option>
                  <option value="LLP">LLP</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="noticeEmail">
                  Notice email *
                </label>
                <input
                  id="noticeEmail"
                  type="email"
                  className="field-input"
                  placeholder="vendor@example.com"
                  value={formData.noticeEmail}
                  onChange={updateField('noticeEmail')}
                />
              </div>
            </div>

            <div className="field-group field-row">
              <div>
                <label className="field-label" htmlFor="phone">
                  Phone no.
                </label>
                <input
                  id="phone"
                  type="tel"
                  className="field-input"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={updateField('phone')}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="panQuick">
                  ID / PAN / GSTIN
                </label>
                <input
                  id="panQuick"
                  type="text"
                  className="field-input"
                  placeholder="PAN or ID number"
                  value={formData.panNumber}
                  onChange={updateField('panNumber')}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="fullAddress">
                Full address *
              </label>
              <textarea
                id="fullAddress"
                className="field-textarea"
                placeholder="Street, city, state, PIN code and country"
                value={formData.fullAddress}
                onChange={updateField('fullAddress')}
              />
            </div>

            {/* Custom Contract Editor */}
            {agreementType === 'custom' && (
              <div className="accordion-section">
                <div className="form-section-header" style={{ marginBottom: 10 }}>
                  <h2 className="form-section-title" style={{ fontSize: 18 }}>
                    Custom contract content
                  </h2>
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="customTitle">
                    Agreement title
                  </label>
                  <input
                    id="customTitle"
                    type="text"
                    className="field-input"
                    placeholder="e.g. Call Center OTS Data Supply Agreement"
                    value={formData.customTitle}
                    onChange={updateField('customTitle')}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="customBody">
                    Clauses &amp; terms (separate sections with a blank line)
                  </label>
                  <textarea
                    id="customBody"
                    className="field-textarea"
                    style={{ minHeight: 160 }}
                    placeholder={'1. Scope of Work\nDescribe deliverables...\n\n2. Payment Terms\nSpecify rates and schedule...'}
                    value={formData.customBody}
                    onChange={updateField('customBody')}
                  />
                </div>
              </div>
            )}

            {/* Pricing & Payment Terms for Data Supply */}
            {agreementType === 'dataSupply' && (
              <div className="accordion-section">
                <button
                  type="button"
                  className="accordion-trigger"
                  onClick={() => setOpenPricingDetails((v) => !v)}
                >
                  {openPricingDetails ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  <span>Order, Pricing &amp; Payment Terms</span>
                </button>
                {openPricingDetails && (
                  <div className="accordion-content">
                    <div className="field-group field-row">
                      <div>
                        <label className="field-label">Unit rate (INR / hr)</label>
                        <input
                          type="number"
                          className="field-input"
                          value={formData.unitRate}
                          onChange={updateField('unitRate')}
                        />
                      </div>
                      <div>
                        <label className="field-label">Hours per batch</label>
                        <input
                          type="number"
                          className="field-input"
                          value={formData.batchHours}
                          onChange={updateField('batchHours')}
                        />
                      </div>
                    </div>
                    <div className="field-group field-row">
                      <div>
                        <label className="field-label">Number of batches</label>
                        <input
                          type="number"
                          className="field-input"
                          value={formData.batchCount}
                          onChange={updateField('batchCount')}
                        />
                      </div>
                      <div>
                        <label className="field-label">Max base price</label>
                        <input
                          type="text"
                          className="field-input"
                          value={`INR ${formatINR(maxBasePrice)}`}
                          disabled
                          style={{ background: '#f4f3ef' }}
                        />
                      </div>
                    </div>

                    <div className="field-group field-row">
                      <div>
                        <label className="field-label">Stage 1 % (Initial)</label>
                        <input
                          type="number"
                          className="field-input"
                          value={formData.stage1Pct}
                          onChange={updateField('stage1Pct')}
                        />
                      </div>
                      <div>
                        <label className="field-label">Stage 1 Timeline</label>
                        <input
                          type="text"
                          className="field-input"
                          value={formData.stage1Timeline}
                          onChange={updateField('stage1Timeline')}
                        />
                      </div>
                    </div>

                    <div className="field-group field-row">
                      <div>
                        <label className="field-label">Stage 2 % (Second)</label>
                        <input
                          type="number"
                          className="field-input"
                          value={formData.stage2Pct}
                          onChange={updateField('stage2Pct')}
                        />
                      </div>
                      <div>
                        <label className="field-label">Stage 2 Timeline</label>
                        <input
                          type="text"
                          className="field-input"
                          value={formData.stage2Timeline}
                          onChange={updateField('stage2Timeline')}
                        />
                      </div>
                    </div>

                    <div className="field-group field-row">
                      <div>
                        <label className="field-label">Stage 3 % (Balance)</label>
                        <input
                          type="number"
                          className="field-input"
                          value={formData.stage3Pct}
                          onChange={updateField('stage3Pct')}
                        />
                      </div>
                      <div>
                        <label className="field-label">Stage 3 Timeline</label>
                        <input
                          type="text"
                          className="field-input"
                          value={formData.stage3Timeline}
                          onChange={updateField('stage3Timeline')}
                        />
                      </div>
                    </div>

                    <div className="field-row">
                      <div>
                        <label className="field-label">Upload (Working Days)</label>
                        <input
                          type="number"
                          className="field-input"
                          value={formData.uploadDays}
                          onChange={updateField('uploadDays')}
                        />
                      </div>
                      <div>
                        <label className="field-label">QC Report (Cal. Days)</label>
                        <input
                          type="number"
                          className="field-input"
                          value={formData.qcDays}
                          onChange={updateField('qcDays')}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Agreement Details Accordion */}
            <div className="accordion-section">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => setOpenAgreementDetails((v) => !v)}
              >
                {openAgreementDetails ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                <span>Agreement details</span>
              </button>
              {openAgreementDetails && (
                <div className="accordion-content field-row">
                  <div>
                    <label className="field-label" htmlFor="effectiveDate">
                      Effective date
                    </label>
                    <input
                      id="effectiveDate"
                      type="date"
                      className="field-input"
                      value={formData.effectiveDate}
                      onChange={updateField('effectiveDate')}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="courtLocation">
                      Court location in India *
                    </label>
                    <input
                      id="courtLocation"
                      type="text"
                      className="field-input"
                      value={formData.courtLocation}
                      onChange={updateField('courtLocation')}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Registration & Tax Details Accordion */}
            <div className="accordion-section">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => setOpenRegDetails((v) => !v)}
              >
                {openRegDetails ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                <span>Registration &amp; tax details</span>
              </button>
              {openRegDetails && (
                <div className="accordion-content">
                  <div className="field-group field-row">
                    <div>
                      <label className="field-label">PAN</label>
                      <input
                        type="text"
                        className="field-input"
                        placeholder="ABCDE1234F"
                        value={formData.panNumber}
                        onChange={updateField('panNumber')}
                      />
                    </div>
                    <div>
                      <label className="field-label">GSTIN (optional)</label>
                      <input
                        type="text"
                        className="field-input"
                        placeholder="37AAICV8360P1ZE"
                        value={formData.gstinNumber}
                        onChange={updateField('gstinNumber')}
                      />
                    </div>
                  </div>
                  <div className="field-group">
                    <label className="field-label">Registration / CIN (optional)</label>
                    <input
                      type="text"
                      className="field-input"
                      placeholder="e.g. U72900AP2022PTC122120"
                      value={formData.regNumber}
                      onChange={updateField('regNumber')}
                    />
                  </div>
                  <div className="field-row">
                    <div>
                      <label className="field-label">Authorised signatory</label>
                      <input
                        type="text"
                        className="field-input"
                        placeholder="Signatory name"
                        value={formData.vendorSignatory}
                        onChange={updateField('vendorSignatory')}
                      />
                    </div>
                    <div>
                      <label className="field-label">Capacity / Title</label>
                      <input
                        type="text"
                        className="field-input"
                        placeholder="e.g. Individual / Director"
                        value={formData.vendorCapacity}
                        onChange={updateField('vendorCapacity')}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Vijetha Contact & Signatory Accordion */}
            <div className="accordion-section">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => setOpenVijethaDetails((v) => !v)}
              >
                {openVijethaDetails ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                <span>Vijetha contact &amp; signatory</span>
              </button>
              {openVijethaDetails && (
                <div className="accordion-content">
                  <div className="field-group">
                    <label className="field-label">Vijetha notice email</label>
                    <input
                      type="email"
                      className="field-input"
                      placeholder="legal@vijethasoftwares.com"
                      value={formData.vijethaEmail}
                      onChange={updateField('vijethaEmail')}
                    />
                  </div>
                  <div className="field-row">
                    <div>
                      <label className="field-label">Signatory name</label>
                      <input
                        type="text"
                        className="field-input"
                        placeholder="Signatory name"
                        value={formData.vijethaSignatory}
                        onChange={updateField('vijethaSignatory')}
                      />
                    </div>
                    <div>
                      <label className="field-label">Designation</label>
                      <input
                        type="text"
                        className="field-input"
                        placeholder="e.g. Director"
                        value={formData.vijethaDesignation}
                        onChange={updateField('vijethaDesignation')}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="form-footer-actions">
              <button
                type="button"
                className="btn-outline"
                onClick={() => exportContractToWord({ agreementType, formData, blank: true })}
              >
                Blank Word template
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => exportContractToWord({ agreementType, formData, blank: false })}
              >
                Download Word
              </button>
            </div>
            <p className="form-footer-note">
              Save or Send for Signature to persist vendor contracts. Review all terms before signing.
            </p>
          </section>

          {/* Right Live Preview Panel */}
          <section className="preview-card">
            <div className="preview-toolbar">
              <div className="preview-toolbar-left">
                <span className="preview-label">Live preview</span>
                <span className="preview-badge">{activeMeta.badge}</span>
                <button
                  type="button"
                  onClick={() => setDirectEditMode((v) => !v)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    border: directEditMode ? '1px solid #144d39' : '1px solid #d8d5cc',
                    background: directEditMode ? '#144d39' : '#fff',
                    color: directEditMode ? '#fff' : '#1a1d1a',
                    cursor: 'pointer',
                  }}
                >
                  {directEditMode ? 'Editing directly (click text)' : 'Edit text directly'}
                </button>
                {currentStatus === 'signed' && (
                  <span className="preview-badge" style={{ background: '#dff2e7', color: '#12382b' }}>
                    SIGNED
                  </span>
                )}
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setIsEditingDoc((v) => !v)}
                  style={{
                    padding: '4px 10px',
                    fontSize: 12,
                    borderColor: isEditingDoc ? '#df5246' : undefined,
                    color: isEditingDoc ? '#df5246' : undefined,
                  }}
                >
                  {isEditingDoc ? 'Done editing' : 'Edit text directly'}
                </button>
              </div>
              <div className="preview-pagination">
                <button
                  type="button"
                  className="page-btn"
                  disabled={activeSection <= 1}
                  onClick={() => jumpToSection(activeSection - 1)}
                  aria-label="Previous section"
                >
                  <ChevronLeft size={15} />
                </button>
                <span>
                  Section {activeSection} / {totalSections}
                </span>
                <button
                  type="button"
                  className="page-btn"
                  disabled={activeSection >= totalSections}
                  onClick={() => jumpToSection(activeSection + 1)}
                  aria-label="Next section"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div className="preview-viewport" ref={viewportRef}>
              {sections.map((sec) => (
                <article
                  key={sec.id}
                  className="doc-page"
                  contentEditable={directEditMode}
                  suppressContentEditableWarning
                  style={directEditMode ? { outline: '2px dashed #144d39' } : undefined}
                  ref={(el) => {
                    sectionRefs.current[sec.id] = el;
                  }}
                >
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
                    if (block.type === 'h2') {
                      return (
                        <h2
                          key={idx}
                          className={`doc-h2 ${isEditingDoc ? 'doc-editable' : ''}`}
                          contentEditable={isEditingDoc}
                          suppressContentEditableWarning
                        >
                          {block.text}
                        </h2>
                      );
                    }
                    if (block.type === 'p') {
                      return (
                        <p
                          key={idx}
                          className={`doc-p ${isEditingDoc ? 'doc-editable' : ''}`}
                          contentEditable={isEditingDoc}
                          suppressContentEditableWarning
                        >
                          {block.parts.map((part, pIdx) => (
                            <RenderPart key={pIdx} part={part} />
                          ))}
                        </p>
                      );
                    }
                    if (block.type === 'signatures') {
                      const vendorIsLeft = agreementType === 'nda';
                      const renderSigBlock = (side, isVendor) => (
                        <div className="doc-sig-block">
                          <p>
                            <strong>
                              <RenderPart part={side.heading} />
                            </strong>
                          </p>
                          {isVendor && signatureData ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '10px 0' }}>
                              <img src={signatureData.signatureImage} alt="Vendor Signature" style={{ maxHeight: 54 }} />
                              {signatureData.stampImage && (
                                <img src={signatureData.stampImage} alt="Vendor Stamp" style={{ maxHeight: 64 }} />
                              )}
                            </div>
                          ) : (
                            <div className="doc-sig-line" />
                          )}
                          <p>
                            Name{' '}
                            {isVendor && signatureData ? (
                              signatureData.signerName
                            ) : (
                              <RenderPart part={side.name} />
                            )}
                          </p>
                          <p>
                            {side.roleLabel}{' '}
                            {isVendor && signatureData ? (
                              signatureData.signerCapacity
                            ) : (
                              <RenderPart part={side.roleValue} />
                            )}
                          </p>
                          <p>
                            Date{' '}
                            {isVendor && signatureData
                              ? signatureData.signerDate
                              : '______________________'}
                          </p>
                        </div>
                      );

                      return (
                        <div key={idx} className="doc-signatures-grid">
                          {renderSigBlock(block.left, vendorIsLeft)}
                          {renderSigBlock(block.right, !vendorIsLeft)}
                        </div>
                      );
                    }
                    return null;
                  })}
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onSaved={(s) => {
            setFormData((prev) => ({
              ...prev,
              vijethaSignatory: s.vijethaSignatory || prev.vijethaSignatory,
              vijethaDesignation: s.vijethaDesignation || prev.vijethaDesignation,
            }));
          }}
        />
      )}

      {showProjects && (
        <ProjectsModal
          folders={folders}
          onClose={() => setShowProjects(false)}
          onSelectVendorForContract={({ projectId: pid, folder, vendorName, vendorEmail, quotedRate }) => {
            setCurrentContractId(null);
            setProjectId(pid);
            setSelectedFolder(folder || 'Egocentric');
            setAgreementType('dataSupply');
            setIncludeNda(true);
            setFormData((prev) => ({
              ...INITIAL_FORM,
              legalName: vendorName || '',
              noticeEmail: vendorEmail || '',
              unitRate: quotedRate ? Number(quotedRate) : prev.unitRate,
            }));
          }}
        />
      )}
    </div>
  );
}
