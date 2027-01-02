import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Headphones,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import Globe3D from './components/Globe3D.jsx';
import LottiePulse from './components/LottiePulse.jsx';

const DIVISIONS = [
  {
    id: 'engineering',
    label: 'Software & AI Engineering',
    title: 'Enterprise Software, Cloud & Applied AI',
    description:
      'End-to-end product engineering, custom ERP platforms, web and mobile applications, and production AI/ML systems built for reliability and scale.',
    features: [
      'Custom Web & Mobile App Development',
      'Applied AI, LLM & Machine Learning Pipelines',
      'Cloud Architecture, DevOps & Infrastructure',
      'Cybersecurity, SAP & Business Intelligence',
    ],
  },
  {
    id: 'vensai',
    label: 'VenSai Labs',
    title: 'VenSai Labs — Flagship Technology & Venture Division',
    description:
      'Operating under Vijetha Softwares Pvt. Ltd. from Vijayawada, VenSai Labs serves as a unified technology, e-commerce, brand, and KPO/BPO partner for startups and enterprises.',
    features: [
      'Shopify Plus & Custom E-Commerce APIs',
      'Dedicated Engineering & Product Pods',
      'Brand Strategy, Digital Marketing & Creative',
      'Fixed-Scope & Managed Delivery Frameworks',
    ],
  },
  {
    id: 'operations',
    label: 'KPO / BPO & Managed Ops',
    title: 'Global KPO, BPO & Business Operations',
    description:
      'Single-accountability operational teams combining IT and non-IT capabilities to support growing enterprises, institutes, and international clients.',
    features: [
      '24/7 Customer Support & Technical Helpdesk',
      'Knowledge Process Outsourcing (KPO)',
      'Back-Office & Data Operations',
      'Dedicated Resource & Talent Augmentation',
    ],
  },
  {
    id: 'incubation',
    label: 'Venture Incubation',
    title: 'Startup Incubation & Technology Consulting',
    description:
      'Partnering with founders from zero-to-one—providing technical architecture, MVP engineering, go-to-market execution, and operational scale.',
    features: [
      'Zero-to-One MVP & Platform Architecture',
      'Technology Due Diligence & Advisory',
      'Shared Engineering & Design Infrastructure',
      'Long-Term Venture & Enterprise Partnerships',
    ],
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

export default function App() {
  const [activeTab, setActiveTab] = useState('engineering');
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    division: 'Software & AI Engineering',
    message: '',
  });

  const currentDivision = DIVISIONS.find((d) => d.id === activeTab) || DIVISIONS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand">
            <img
              src="/logo.png"
              alt="Vijetha Softwares Pvt. Ltd. Logo"
              style={{
                height: '44px',
                width: 'auto',
                borderRadius: '6px',
                objectFit: 'contain',
              }}
            />
            <div className="brand-text">
              <span className="brand-name">Vijetha Softwares</span>
              <span className="brand-sub">Private Limited</span>
            </div>
          </a>

          <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#divisions" onClick={() => setMenuOpen(false)}>Divisions</a>
            <a href="#vensai-labs" onClick={() => setMenuOpen(false)}>VenSai Labs</a>
            <a href="#governance" onClick={() => setMenuOpen(false)}>Governance</a>
            <a href="#contact" className="nav-cta" onClick={() => setMenuOpen(false)}>
              Partner With Us <ArrowRight size={15} />
            </a>
          </nav>

          <button
            className="mobile-toggle"
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Hero with 3D Interactive Globe */}
      <section id="top" className="hero">
        <div className="container hero-grid">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
          >
            <div className="hero-badge">
              <Globe size={14} /> Incorporated in India • CIN: U72900AP2022PTC122120
            </div>
            <h1>
              Engineering <span>Enterprise Software</span>, Ventures &amp; Global Operations.
            </h1>
            <p className="hero-lead">
              Vijetha Softwares Private Limited is an integrated technology, software engineering,
              startup incubation, and KPO/BPO enterprise—powering digital transformation and
              operating flagship initiatives including <strong>VenSai Labs</strong>.
            </p>
            <div className="hero-actions">
              <a href="#divisions" className="btn-primary">
                Explore Our Divisions <ArrowRight size={17} />
              </a>
              <a href="#vensai-labs" className="btn-secondary">
                Discover VenSai Labs
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="hero-card"
            style={{ textAlign: 'center' }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '8px',
              }}
            >
              <span className="hero-card-title" style={{ marginBottom: 0 }}>
                Global 3D Network
              </span>
              <LottiePulse size={40} />
            </div>
            <Globe3D />
            <div className="hero-stat-grid" style={{ marginTop: '12px', textAlign: 'left' }}>
              <div className="hero-stat">
                <strong>2022</strong>
                <span>Incorporated June 29, 2022</span>
              </div>
              <div className="hero-stat">
                <strong>IT + KPO</strong>
                <span>Unified Delivery Model</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About / Core Pillars */}
      <section id="about" className="section">
        <div className="container">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <span className="section-eyebrow">Corporate Overview</span>
            <h2>Built for Single-Accountability Enterprise Delivery</h2>
            <p>
              Combining deep software engineering with operational excellence, Vijetha Softwares
              Pvt. Ltd. bridges technology, business consulting, and managed services under one
              corporate roof.
            </p>
          </motion.div>

          <div className="grid-3">
            {[
              {
                icon: <Code2 size={22} />,
                title: 'Product & Cloud Engineering',
                desc: 'Full-lifecycle web, mobile, and cloud-native platforms engineered with modern architectures, DevOps automation, and enterprise security.',
              },
              {
                icon: <Cpu size={22} />,
                title: 'Applied AI & Automation',
                desc: 'Intelligent workflows, custom machine learning models, and business intelligence systems that turn complex data into operational advantage.',
              },
              {
                icon: <Headphones size={22} />,
                title: 'BPO / KPO & Consulting',
                desc: 'Dedicated resource pods, customer operations, and strategic consulting tailored for startups, institutes, and scaling enterprises.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                className="card"
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -6, scale: 1.01 }}
              >
                <div className="card-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Divisions */}
      <section id="divisions" className="section section-alt">
        <div className="container">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <span className="section-eyebrow">Our Divisions</span>
            <h2>Integrated Capabilities Across Technology &amp; Operations</h2>
            <p>
              Select a division below to explore how Vijetha Softwares Pvt. Ltd. structures its
              engineering, venture, and managed service capabilities.
            </p>
          </motion.div>

          <div className="tabs" role="tablist">
            {DIVISIONS.map((div) => (
              <button
                key={div.id}
                role="tab"
                aria-selected={activeTab === div.id}
                className={`tab-btn ${activeTab === div.id ? 'active' : ''}`}
                onClick={() => setActiveTab(div.id)}
              >
                {div.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentDivision.id}
              className="tab-panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <h3>{currentDivision.title}</h3>
              <p style={{ color: 'var(--slate-500)', marginTop: '10px', maxWidth: '760px' }}>
                {currentDivision.description}
              </p>
              <ul className="feature-list">
                {currentDivision.features.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={18} color="var(--cyan-500)" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* VenSai Labs Spotlight with Lottie */}
      <section id="vensai-labs" className="section">
        <div className="container">
          <motion.div
            className="vensai-banner"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <LottiePulse size={48} />
                <span className="section-eyebrow" style={{ color: 'var(--gold-400)', marginBottom: 0 }}>
                  Flagship Operating Brand
                </span>
              </div>
              <h3>VenSai Labs</h3>
              <p>
                Operated under Vijetha Softwares Pvt. Ltd., VenSai Labs is our dedicated technology
                studio and outsourcing partner—delivering software engineering, AI/ML, Shopify Plus
                e-commerce, brand production, and KPO/BPO operations for global clients.
              </p>
              <a
                href="https://vensailabs.in"
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                Visit vensailabs.in <ArrowRight size={16} />
              </a>
            </div>

            <div className="vensai-pills">
              {[
                'Software Engineering',
                'AI & Machine Learning',
                'Cloud & DevOps',
                'Cybersecurity & SAP',
                'Shopify Plus & APIs',
                'Brand & Creative',
                'KPO / BPO Operations',
              ].map((pill) => (
                <motion.span
                  key={pill}
                  className="pill"
                  whileHover={{ scale: 1.06, backgroundColor: 'rgba(255,255,255,0.18)' }}
                >
                  {pill}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Governance & Contact */}
      <section id="governance" className="section section-alt">
        <div className="container grid-2">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            <div className="section-header" style={{ marginBottom: '28px' }}>
              <span className="section-eyebrow">Corporate Governance</span>
              <h2>Statutory &amp; Leadership Profile</h2>
              <p>
                Registered in India with transparent corporate governance and multi-city operational
                presence across Andhra Pradesh.
              </p>
            </div>

            <div className="info-table">
              <div className="info-row">
                <span>Legal Entity</span>
                <strong>Vijetha Softwares Private Limited</strong>
              </div>
              <div className="info-row">
                <span>Corporate Identification (CIN)</span>
                <strong>U72900AP2022PTC122120</strong>
              </div>
              <div className="info-row">
                <span>Incorporation Date</span>
                <strong>June 29, 2022</strong>
              </div>
              <div className="info-row">
                <span>Registered Office</span>
                <strong>Visakhapatnam, Andhra Pradesh, India</strong>
              </div>
              <div className="info-row">
                <span>Operating Hub</span>
                <strong>Vijayawada, Andhra Pradesh (VenSai Labs)</strong>
              </div>
              <div className="info-row">
                <span>Board of Directors</span>
                <strong>Nookambika Mani Pilla &amp; Shubhanjali Patel</strong>
              </div>
            </div>
          </motion.div>

          <motion.div
            id="contact"
            className="card"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            <span className="section-eyebrow">Get In Touch</span>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Start a Conversation</h3>
            <p style={{ marginBottom: '20px' }}>
              Reach out for enterprise software, dedicated pods, or strategic partnerships.
            </p>

            {submitted ? (
              <div
                style={{
                  padding: '24px',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '10px',
                  color: '#166534',
                }}
              >
                <strong>Thank you, {formData.name || 'Partner'}.</strong>
                <p style={{ marginTop: '6px', fontSize: '0.92rem' }}>
                  Your inquiry for <strong>{formData.division}</strong> has been recorded. Our team
                  will respond via <strong>contact@vensailabs.in</strong>.
                </p>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    required
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Work Email</label>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="division">Area of Interest</label>
                  <select
                    id="division"
                    value={formData.division}
                    onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                  >
                    <option>Software &amp; AI Engineering</option>
                    <option>VenSai Labs Engagement</option>
                    <option>KPO / BPO &amp; Managed Operations</option>
                    <option>Startup Incubation &amp; Consulting</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="message">Project or Inquiry Details</label>
                  <textarea
                    id="message"
                    rows={3}
                    required
                    placeholder="Tell us about your requirements..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>
                  Submit Inquiry <ArrowRight size={16} />
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand" style={{ marginBottom: '14px' }}>
                <img
                  src="/logo.png"
                  alt="Vijetha Softwares Pvt. Ltd. Logo"
                  style={{
                    height: '44px',
                    width: 'auto',
                    borderRadius: '6px',
                    objectFit: 'contain',
                  }}
                />
                <div className="brand-text">
                  <span className="brand-name" style={{ color: 'var(--white)' }}>
                    Vijetha Softwares
                  </span>
                  <span className="brand-sub">Private Limited</span>
                </div>
              </div>
              <p style={{ fontSize: '0.88rem', maxWidth: '340px' }}>
                Enterprise software engineering, applied AI, venture incubation, and KPO/BPO
                operations—headquartered in Andhra Pradesh, India.
              </p>
            </div>

            <div>
              <div className="footer-title">Quick Links</div>
              <ul className="footer-links">
                <li><a href="#about">Corporate Overview</a></li>
                <li><a href="#divisions">Business Divisions</a></li>
                <li><a href="#vensai-labs">VenSai Labs</a></li>
                <li><a href="#governance">Governance</a></li>
              </ul>
            </div>

            <div>
              <div className="footer-title">Contact</div>
              <ul className="footer-links">
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Mail size={15} /> contact@vensailabs.in
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={15} /> +91 8309057182
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={15} /> Visakhapatnam &amp; Vijayawada, AP
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Vijetha Softwares Private Limited. All rights reserved.</span>
            <span>CIN: U72900AP2022PTC122120</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
