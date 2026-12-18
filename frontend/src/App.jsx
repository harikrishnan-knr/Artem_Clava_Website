import { useEffect, useState } from "react";

const PROJECTS = [
  {
    title: "Storybook Feature Wall",
    category: "Custom mural · Residential",
    image: "mural-in-progress.jpg",
    description: "A sweeping, hand-painted fantasy mural turns this wall into an expressive focal point.",
  },
  {
    title: "Tropical Garden",
    category: "Botanical · Wall mural",
    image: "tropical-mural.jpg",
    description: "Oversized flowers and lush foliage bring a vivid, immersive feel to this feature wall.",
  },
  {
    title: "Botanical Lines",
    category: "Residential · Wall mural",
    image: "botanical-wall-art.jpg",
    description: "Soft botanical shapes and a considered palette create a calm, contemporary statement wall.",
  },
  {
    title: "Golden Mandala",
    category: "Decorative · Wall art",
    image: "gold-mandala-mural.jpg",
    description: "A detailed, gold-toned mandala mural brings pattern and warmth to the room.",
  },
];

const PROCESS = [
  ["01", "A conversation", "We learn about your space, your taste and the feeling you want to create."],
  ["02", "A considered concept", "Our artists shape your brief into a thoughtful design and clear proposal."],
  ["03", "Made with care", "We refine the details, select materials and bring the artwork to life."],
  ["04", "Installed in your space", "Our team takes care of the finishing touches, right through to handover."],
];

const IMAGE = (filename) => `/artwork/${filename}`;

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

function Enquiry({ services }) {
  const empty = {
    name: "",
    email: "",
    phone: "",
    service: "",
    wallWidth: "",
    wallHeight: "",
    projectLocation: "",
    preferredDate: "",
    message: "",
  };
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ kind: "idle", text: "" });
  const isMural = form.service === "Wall murals";
  const localToday = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  const update = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const send = async (event) => {
    event.preventDefault();
    setStatus({ kind: "busy", text: "" });
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus({ kind: "error", text: result.error || "We couldn't send your enquiry. Please try again." });
        return;
      }
      setForm(empty);
      const emailNotice = result.email_status === "sent"
        ? ""
        : result.email_status === "failed"
          ? " The request was saved, but the studio email notification failed."
          : " Studio email notifications are not configured yet.";
      setStatus({
        kind: result.email_status === "sent" ? "ok" : "warning",
        text: isMural
          ? `Mural request received. The studio will contact you to confirm your consultation date.${emailNotice}`
          : `Thank you. Your enquiry has been received.${emailNotice}`,
      });
    } catch {
      setStatus({ kind: "error", text: "We couldn't reach the studio. Please try again shortly." });
    }
  };

  return (
    <form className="enquiry-form" onSubmit={send}>
      <div className="mural-booking-intro">
        <strong>Order a custom wall mural</strong>
        <p>Request a custom quote and preferred consultation date for your space.</p>
        <button
          className="mural-booking-start"
          type="button"
          onClick={() => setForm((current) => ({ ...current, service: "Wall murals" }))}
        >
          Start Wall mural Booking <Arrow />
        </button>
      </div>
      <label>
        Your name
        <input autoComplete="name" value={form.name} onChange={update("name")} required />
      </label>
      <label>
        Email address
        <input type="email" autoComplete="email" value={form.email} onChange={update("email")} required />
      </label>
      <label>
        Phone number
        <input type="tel" autoComplete="tel" maxLength={20} value={form.phone} onChange={update("phone")} required />
      </label>
      <label>
        I’m interested in
        <select value={form.service} onChange={update("service")}>
          <option value="">Choose a service</option>
          {services.map((service) => (
            <option key={service.id} value={service.title}>{service.title}</option>
          ))}
        </select>
      </label>
      {isMural && (
        <fieldset className="mural-booking-fields">
          <legend>Wall details & consultation</legend>
          <label>
            Wall width (ft)
            <input
              type="number"
              min="0.1"
              max="1000"
              step="0.1"
              value={form.wallWidth}
              onChange={update("wallWidth")}
              required
            />
          </label>
          <label>
            Wall height (ft)
            <input
              type="number"
              min="0.1"
              max="1000"
              step="0.1"
              value={form.wallHeight}
              onChange={update("wallHeight")}
              required
            />
          </label>
          <label>
            City / project area
            <input
              autoComplete="address-level2"
              maxLength={120}
              value={form.projectLocation}
              onChange={update("projectLocation")}
              required
            />
          </label>
          <label>
            Preferred consultation date
            <input
              type="date"
              min={localToday}
              value={form.preferredDate}
              onChange={update("preferredDate")}
              required
            />
          </label>
          <p className="booking-note">
            Your date is a request. The studio will confirm availability before the consultation is booked.
          </p>
        </fieldset>
      )}
      <label className="form-message">
        Tell us a little about your space
        <textarea rows={4} value={form.message} onChange={update("message")} required />
      </label>
      <div className="form-submit">
        <button className="button button-dark" type="submit" disabled={status.kind === "busy"}>
          {status.kind === "busy"
            ? "Sending…"
            : isMural
              ? "Request mural quote & booking"
              : "Send an enquiry"} <Arrow />
        </button>
        {status.text && (
          <p className={`form-status ${status.kind}`} role="status">{status.text}</p>
        )}
      </div>
    </form>
  );
}

function ProjectDialog({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("dialog-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("dialog-open");
    };
  }, [project, onClose]);

  if (!project) return null;
  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Close project details">×</button>
        <img src={IMAGE(project.image)} alt="" />
        <div className="dialog-copy">
          <span className="eyebrow">{project.category}</span>
          <h2 id="dialog-title">{project.title}</h2>
          <p>{project.description}</p>
          <a className="text-link" href="#contact" onClick={onClose}>Create something together <Arrow /></a>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [site, setSite] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [activeProject, setActiveProject] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/site")
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load studio details.");
        return response.json();
      })
      .then(setSite)
      .catch(() => setLoadError("We couldn't load the studio details. Please refresh to try again."));
  }, []);

  const closeMenu = () => setMenuOpen(false);

  if (loadError) return <p className="loading error-message" role="alert">{loadError}</p>;
  if (!site) return <p className="loading">Preparing something beautiful…</p>;

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Artem Clava home">
          <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className={`menu-icon ${menuOpen ? "is-open" : ""}`} aria-hidden="true"><i /><i /></span>
        </button>
        <nav className={`primary-navigation ${menuOpen ? "is-open" : ""}`} id="primary-navigation" aria-label="Main navigation">
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#services" onClick={closeMenu}>Services</a>
          <a href="#work" onClick={closeMenu}>Our work</a>
          <a href="#process" onClick={closeMenu}>Our process</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="#contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <img
            className="hero-image"
            src={IMAGE("botanical-bedroom-mural.jpg")}
            alt="Bedroom with a hand-painted botanical mural across the wall"
            fetchpriority="high"
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow hero-eyebrow">Wall murals · Wall art · Custom paintings</p>
            <h1 id="hero-title">Luxury art<br />for <em>inspired living.</em></h1>
            <p className="hero-description">{site.tagline} Bespoke work, thoughtfully made for your space.</p>
            <div className="hero-actions">
              <a className="button button-gold" href="#contact">Start a project enquiry <Arrow /></a>
              <a className="hero-text-link" href="#work">Discover our work <Arrow diagonal /></a>
            </div>
          </div>
          <div className="hero-signature"><span>✳</span> Signature mural living experience</div>
          <a className="scroll-cue" href="#services"><span>Scroll to explore</span><i aria-hidden="true" /></a>
          <div className="hero-index" aria-hidden="true">01 / 04</div>
        </section>

        <section className="stats-bar" aria-label="Studio at a glance">
          {site.stats.map((stat, index) => (
            <div className="stat" key={stat.label}>
              <span className="stat-index">0{index + 1}</span>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </section>

        <section className="section services-section" id="services">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Made for your world</p>
              <h2>Artistic solutions<br /><em>for every space.</em></h2>
            </div>
            <p className="section-intro">{site.about}</p>
          </div>
          <div className="services-grid">
            {site.services.map((service, index) => (
              <article className="service-card" key={service.id}>
                <span className="service-number">0{index + 1}</span>
                <span className="service-symbol" aria-hidden="true">{["✳", "◌", "▧", "⌂", "◇", "✣"][index % 6]}</span>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <a className="service-link" href="#contact" aria-label={`Enquire about ${service.title}`}>
                  Enquire about this <Arrow diagonal />
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="work-section" id="work">
          <div className="section work-inner">
            <div className="work-heading">
              <div>
                <p className="eyebrow">A few things we’ve made</p>
                <h2>Selected <em>work.</em></h2>
              </div>
              <span className="work-count">01 — 04</span>
            </div>
            <div className="project-grid">
              {PROJECTS.map((project, index) => (
                <button className={`project-card project-${index + 1}`} type="button" key={project.title} onClick={() => setActiveProject(project)}>
                  <img src={IMAGE(project.image)} alt="" loading="lazy" />
                  <span className="project-overlay" />
                  <span className="project-info">
                    <span className="project-category">{project.category}</span>
                    <span className="project-title">{project.title}</span>
                  </span>
                  <span className="project-arrow" aria-hidden="true"><Arrow diagonal /></span>
                </button>
              ))}
            </div>
            <p className="work-note">Every artwork begins with a conversation and ends with a space that feels unmistakably yours.</p>
          </div>
        </section>

        <section className="process-section section" id="process">
          <div className="process-heading">
            <p className="eyebrow">Good things take shape</p>
            <h2>From first thought<br />to <em>finished space.</em></h2>
            <p>A considered, collaborative process from the first sketch to the final brushstroke.</p>
          </div>
          <div className="process-list">
            {PROCESS.map(([number, title, description]) => (
              <article className="process-step" key={number}>
                <span className="process-number">{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
                <span className="process-arrow" aria-hidden="true"><Arrow diagonal /></span>
              </article>
            ))}
          </div>
        </section>

        <section className="studio-note">
          <img src={IMAGE("public-mural-installation.jpg")} alt="Large-scale colourful mural installation with an artist adding finishing touches" loading="lazy" />
          <div className="studio-note-shade" />
          <div className="studio-note-copy">
            <p className="eyebrow">The Artem Clava difference</p>
            <h2>Thoughtful art.<br /><em>Lasting feeling.</em></h2>
            <p>Original ideas, skilled hands and an eye for the details that make a space feel like yours.</p>
            <a className="button button-gold" href="#contact">Let’s make it yours <Arrow /></a>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-intro">
            <p className="eyebrow">Your space, your story</p>
            <h2>Let’s create<br /><em>something extraordinary.</em></h2>
            <p>Tell us what you have in mind. We’ll get back to you with ideas, guidance and a thoughtful next step.</p>
            <a className="contact-whatsapp" href="https://wa.me/916383283731?text=Hi%20Artem%20Clava%2C%20I%20would%20like%20to%20enquire%20about%20a%20project" target="_blank" rel="noreferrer">
              Prefer a quick chat? <strong>Message us on WhatsApp <Arrow diagonal /></strong>
            </a>
          </div>
          <div className="contact-form-wrap"><Enquiry services={site.services} /></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-about">
            <a className="brand footer-brand" href="#home">
              <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
            </a>
            <p>Where creativity meets considered living. Handcrafted art and installations for spaces across India.</p>
            <a className="footer-social" href="https://www.instagram.com/artemclava/" target="_blank" rel="noreferrer">Follow along on Instagram <Arrow diagonal /></a>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="#services">Services</a>
            <a href="#work">Our work</a>
            <a href="#process">Our process</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footer-links">
            <h3>Find us</h3>
            <span>Chennai, India</span>
            <a href="mailto:hello@artemclava.in">hello@artemclava.in</a>
            <a href="tel:+916383283731">+91 63832 83731</a>
          </div>
          <div className="footer-note">
            <span className="footer-star" aria-hidden="true">✳</span>
            <p>Creative spaces.<br /><em>Happier lives.</em></p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Artem Clava India. All rights reserved.</span>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
      <ProjectDialog project={activeProject} onClose={() => setActiveProject(null)} />
    </>
  );
}
