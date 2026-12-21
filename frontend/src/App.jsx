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
  {
    title: "Public Art Installation",
    category: "Commercial · Large scale",
    image: "public-mural-installation.jpg",
    description: "A vibrant public artwork created to bring colour and character to a shared urban space.",
  },
  {
    title: "Bedroom Botanical",
    category: "Residential · Bespoke mural",
    image: "botanical-bedroom-mural.jpg",
    description: "A calm botanical scene transforms the bedroom into a restful, layered retreat.",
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

function InternshipForm() {
  const empty = {
    name: "",
    email: "",
    phone: "",
    discipline: "",
    portfolio: "",
    availability: "",
    message: "",
  };
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ kind: "idle", text: "" });
  const update = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ kind: "busy", text: "" });
    try {
      const response = await fetch("/api/internships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus({ kind: "error", text: result.error || "We couldn't save your application. Please try again." });
        return;
      }
      setForm(empty);
      setStatus({
        kind: result.email_status === "sent" ? "ok" : "warning",
        text: result.email_status === "sent"
          ? "Thank you. Your internship application has been submitted."
          : "Your application was received, and will be reviewed by the studio.",
      });
    } catch {
      setStatus({ kind: "error", text: "We couldn't reach the studio. Please try again shortly." });
    }
  };

  return (
    <form className="internship-form" onSubmit={submit}>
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
        Area of interest
        <select value={form.discipline} onChange={update("discipline")} required>
          <option value="">Choose an area</option>
          <option>Art and mural painting</option>
          <option>Illustration and concept design</option>
          <option>Interior design</option>
          <option>3D relief and sculpture</option>
          <option>Social media and marketing</option>
          <option>Operations and project support</option>
        </select>
      </label>
      <label className="internship-full">
        Portfolio or resume link
        <input type="url" maxLength={300} value={form.portfolio} onChange={update("portfolio")} placeholder="https://" />
      </label>
      <label className="internship-full">
        Availability
        <input maxLength={120} value={form.availability} onChange={update("availability")} placeholder="e.g. 3 months, starting June" required />
      </label>
      <label className="internship-full">
        Why would you like to intern with Artem Clava?
        <textarea rows={5} maxLength={1000} value={form.message} onChange={update("message")} required />
      </label>
      <div className="internship-submit internship-full">
        <button className="button button-dark" type="submit" disabled={status.kind === "busy"}>
          {status.kind === "busy" ? "Submitting…" : "Submit application"} <Arrow />
        </button>
        {status.text && <p className={`form-status ${status.kind}`} role="status">{status.text}</p>}
      </div>
    </form>
  );
}

function ServiceMenu({ onNavigate, current = false }) {
  const services = [
    ["wall-murals", "Wall murals"],
    ["custom-paintings", "Custom paintings"],
    ["3d-relief-artwork", "3D relief artwork"],
    ["grc-sculptures", "GRC sculptures"],
    ["facade-art", "Facade art"],
    ["interior-installations", "Interior installations"],
  ];

  return (
    <div className="nav-dropdown">
      <a
        className="nav-dropdown-trigger"
        href="/services"
        aria-current={current ? "page" : undefined}
        onClick={onNavigate}
      >
        Services <span aria-hidden="true">⌄</span>
      </a>
      <div className="nav-dropdown-menu">
        <a href="/services" onClick={onNavigate}>All services</a>
        {services.map(([slug, title]) => (
          <a href={`/services#${slug}`} key={slug} onClick={onNavigate}>{title}</a>
        ))}
      </div>
    </div>
  );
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
          <a className="text-link" href="/contact" onClick={onClose}>Create something together <Arrow /></a>
        </div>
      </section>
    </div>
  );
}

function ServicesPage({ site, menuOpen, setMenuOpen }) {
  const closeMenu = () => setMenuOpen(false);
  const serviceImages = [
    "tropical-mural.jpg",
    "botanical-wall-art.jpg",
    "gold-mandala-mural.jpg",
    "public-mural-installation.jpg",
    "mural-in-progress.jpg",
    "botanical-bedroom-mural.jpg",
  ];

  useEffect(() => {
    document.title = "Services | Artem Clava";
    const frame = window.requestAnimationFrame(() => {
      const hash = window.location.hash;
      if (!hash) return;
      document.querySelector(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="/" aria-label="Artem Clava home">
          <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="services-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className={`menu-icon ${menuOpen ? "is-open" : ""}`} aria-hidden="true"><i /><i /></span>
        </button>
        <nav className={`primary-navigation ${menuOpen ? "is-open" : ""}`} id="services-navigation" aria-label="Main navigation">
          <a href="/" onClick={closeMenu}>Home</a>
          <ServiceMenu onNavigate={closeMenu} current />
          <a href="/our-work" onClick={closeMenu}>Our work</a>
          <a href="/our-process" onClick={closeMenu}>Our process</a>
          <a href="/internship" onClick={closeMenu}>Internship</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="services-hero" aria-labelledby="services-title">
          <img src={IMAGE("mural-in-progress.jpg")} alt="Artist hand-painting a custom mural" fetchpriority="high" />
          <div className="services-hero-shade" />
          <div className="services-hero-copy">
            <p className="eyebrow">Our services</p>
            <h1 id="services-title">Art made to belong<br /><em>to your space.</em></h1>
            <p>{site.about}</p>
            <a className="button button-gold" href="/contact">Discuss your project <Arrow /></a>
          </div>
        </section>

        <section className="services-detail-section">
          <div className="services-detail-heading">
            <p className="eyebrow">What we create</p>
            <h2>Six ways to bring<br /><em>a space to life.</em></h2>
          </div>
          <div className="services-detail-list">
            {site.services.map((service, index) => (
              <article
                className="services-detail-card"
                id={[
                  "wall-murals",
                  "custom-paintings",
                  "3d-relief-artwork",
                  "grc-sculptures",
                  "facade-art",
                  "interior-installations",
                ][index]}
                key={service.id}
              >
                <div className="services-detail-image">
                  <img src={IMAGE(serviceImages[index])} alt="" loading="lazy" />
                  <span>0{index + 1}</span>
                </div>
                <div className="services-detail-copy">
                  <p className="eyebrow">Artem Clava</p>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <a className="text-link" href="/contact">Start a {service.title.toLowerCase()} enquiry <Arrow /></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="services-process">
          <div>
            <p className="eyebrow">Designed around you</p>
            <h2>A simple, thoughtful<br /><em>way to begin.</em></h2>
          </div>
          <div className="services-process-grid">
            {PROCESS.map(([number, title, description]) => (
              <article key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="services-cta">
          <div>
            <p className="eyebrow">Your space, your story</p>
            <h2>Ready to create<br /><em>something extraordinary?</em></h2>
          </div>
          <a className="button button-gold" href="/contact">Request a quote <Arrow /></a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-about">
            <a className="brand footer-brand" href="/">
              <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
            </a>
            <p>Where creativity meets considered living. Handcrafted art and installations for spaces across India.</p>
            <a className="footer-social" href="https://www.instagram.com/artemclava/" target="_blank" rel="noreferrer">Follow along on Instagram <Arrow diagonal /></a>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/">Home</a>
            <a href="/our-work">Our work</a>
            <a href="/our-process">Our process</a>
            <a href="/internship">Internship</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#wall-murals">Wall murals</a>
            <a href="/services#custom-paintings">Custom paintings</a>
            <a href="/services#3d-relief-artwork">3D relief artwork</a>
            <a href="/services#grc-sculptures">GRC sculptures</a>
            <a href="/services#facade-art">Facade art</a>
            <a href="/services#interior-installations">Interior installations</a>
          </div>
          <div className="footer-links">
            <h3>Find us</h3>
            <span>Chennai, India</span>
            <a href="mailto:artemclava0106@gmail.com">artemclava0106@gmail.com</a>
            <a href="tel:+916383283731">+91 6383283731</a>
          </div>
          <div className="footer-note">
            <span className="footer-star" aria-hidden="true">✳</span>
            <p>Creative spaces.<br /><em>Happier lives.</em></p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Artem Clava India. All rights reserved.</span>
          <a href="#main-content">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}

function WorkPage({ menuOpen, setMenuOpen, activeProject, setActiveProject }) {
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    document.title = "Our Work | Artem Clava";
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="/" aria-label="Artem Clava home">
          <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="work-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className={`menu-icon ${menuOpen ? "is-open" : ""}`} aria-hidden="true"><i /><i /></span>
        </button>
        <nav className={`primary-navigation ${menuOpen ? "is-open" : ""}`} id="work-navigation" aria-label="Main navigation">
          <a href="/" onClick={closeMenu}>Home</a>
          <ServiceMenu onNavigate={closeMenu} />
          <a href="/our-work" onClick={closeMenu} aria-current="page">Our work</a>
          <a href="/our-process" onClick={closeMenu}>Our process</a>
          <a href="/internship" onClick={closeMenu}>Internship</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="work-hero" aria-labelledby="work-title">
          <img src={IMAGE("public-mural-installation.jpg")} alt="Large-scale mural installation" fetchpriority="high" />
          <div className="work-hero-shade" />
          <div className="work-hero-copy">
            <p className="eyebrow">Selected projects</p>
            <h1 id="work-title">Spaces transformed<br /><em>by original art.</em></h1>
            <p>A collection of bespoke murals and artworks created for homes, hospitality and public spaces.</p>
          </div>
        </section>

        <section className="portfolio-section">
          <div className="portfolio-heading">
            <div>
              <p className="eyebrow">Our work</p>
              <h2>Made for real spaces,<br /><em>made to stay.</em></h2>
            </div>
            <p>Every project begins with a place and a purpose. Explore a selection of work shaped around both.</p>
          </div>
          <div className="portfolio-grid">
            {PROJECTS.map((project, index) => (
              <button className="portfolio-card" type="button" key={project.title} onClick={() => setActiveProject(project)}>
                <img src={IMAGE(project.image)} alt={project.title} loading="lazy" />
                <span className="portfolio-overlay" />
                <span className="portfolio-info">
                  <span className="project-category">{project.category}</span>
                  <strong>{project.title}</strong>
                </span>
                <span className="project-arrow" aria-hidden="true"><Arrow diagonal /></span>
                <span className="portfolio-index">0{index + 1}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="work-cta">
          <div>
            <p className="eyebrow">Have a space in mind?</p>
            <h2>Let’s make it<br /><em>unmistakably yours.</em></h2>
          </div>
          <a className="button button-gold" href="/contact">Start a project <Arrow /></a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-about">
            <a className="brand footer-brand" href="/">
              <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
            </a>
            <p>Where creativity meets considered living. Handcrafted art and installations for spaces across India.</p>
            <a className="footer-social" href="https://www.instagram.com/artemclava/" target="_blank" rel="noreferrer">Follow along on Instagram <Arrow diagonal /></a>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/">Home</a>
            <a href="/our-work">Our work</a>
            <a href="/our-process">Our process</a>
            <a href="/internship">Internship</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#wall-murals">Wall murals</a>
            <a href="/services#custom-paintings">Custom paintings</a>
            <a href="/services#3d-relief-artwork">3D relief artwork</a>
            <a href="/services#grc-sculptures">GRC sculptures</a>
            <a href="/services#facade-art">Facade art</a>
            <a href="/services#interior-installations">Interior installations</a>
          </div>
          <div className="footer-links">
            <h3>Find us</h3>
            <span>Chennai, India</span>
            <a href="mailto:artemclava0106@gmail.com">artemclava0106@gmail.com</a>
            <a href="tel:+916383283731">+91 6383283731</a>
          </div>
          <div className="footer-note">
            <span className="footer-star" aria-hidden="true">✳</span>
            <p>Creative spaces.<br /><em>Happier lives.</em></p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Artem Clava India. All rights reserved.</span>
          <a href="#main-content">Back to top ↑</a>
        </div>
      </footer>
      <ProjectDialog project={activeProject} onClose={() => setActiveProject(null)} />
    </>
  );
}

function ProcessPage({ menuOpen, setMenuOpen }) {
  const closeMenu = () => setMenuOpen(false);
  const processDetails = [
    ["01", "A conversation", "We begin with your space, ambitions, taste and the feeling you want the finished artwork to create.", "Brief & discovery"],
    ["02", "A considered concept", "Our artists develop mood, scale and composition, refining the direction into a clear and considered proposal.", "Concept & design"],
    ["03", "Made with care", "We prepare the surface, select the right materials and bring the artwork to life with skilled hands.", "Creation & refinement"],
    ["04", "Installed in your space", "Our team carefully completes the finishing touches, installs the work and walks you through handover.", "Installation & handover"],
  ];

  useEffect(() => {
    document.title = "Our Process | Artem Clava";
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="/" aria-label="Artem Clava home">
          <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="process-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className={`menu-icon ${menuOpen ? "is-open" : ""}`} aria-hidden="true"><i /><i /></span>
        </button>
        <nav className={`primary-navigation ${menuOpen ? "is-open" : ""}`} id="process-navigation" aria-label="Main navigation">
          <a href="/" onClick={closeMenu}>Home</a>
          <ServiceMenu onNavigate={closeMenu} />
          <a href="/our-work" onClick={closeMenu}>Our work</a>
          <a href="/our-process" onClick={closeMenu} aria-current="page">Our process</a>
          <a href="/internship" onClick={closeMenu}>Internship</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="process-hero" aria-labelledby="process-title">
          <img src={IMAGE("mural-in-progress.jpg")} alt="Artist working on a custom mural" fetchpriority="high" />
          <div className="process-hero-shade" />
          <div className="process-hero-copy">
            <p className="eyebrow">How we work</p>
            <h1 id="process-title">From first thought<br /><em>to finished space.</em></h1>
            <p>A collaborative, carefully managed process from the first conversation to the final detail.</p>
          </div>
        </section>

        <section className="process-page-section">
          <div className="process-page-heading">
            <p className="eyebrow">A considered journey</p>
            <h2>Good art begins with<br /><em>good listening.</em></h2>
          </div>
          <div className="process-page-list">
            {processDetails.map(([number, title, description, label]) => (
              <article className="process-page-step" key={number}>
                <span className="process-page-number">{number}</span>
                <div className="process-page-label">{label}</div>
                <div className="process-page-copy">
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
                <span className="process-page-arrow" aria-hidden="true"><Arrow diagonal /></span>
              </article>
            ))}
          </div>
        </section>

        <section className="process-page-note">
          <img src={IMAGE("botanical-bedroom-mural.jpg")} alt="Finished botanical mural in a bedroom" loading="lazy" />
          <div className="process-page-note-shade" />
          <div className="process-page-note-copy">
            <p className="eyebrow">Made together</p>
            <h2>Your vision,<br /><em>thoughtfully realised.</em></h2>
            <p>We keep you involved at every meaningful stage, balancing your ideas with our experience and an eye for lasting detail.</p>
            <a className="button button-gold" href="/contact">Begin a conversation <Arrow /></a>
          </div>
        </section>

        <section className="process-cta">
          <div>
            <p className="eyebrow">Ready when you are</p>
            <h2>Tell us about<br /><em>your space.</em></h2>
          </div>
          <a className="button button-gold" href="/contact">Request a consultation <Arrow /></a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-about">
            <a className="brand footer-brand" href="/">
              <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
            </a>
            <p>Where creativity meets considered living. Handcrafted art and installations for spaces across India.</p>
            <a className="footer-social" href="https://www.instagram.com/artemclava/" target="_blank" rel="noreferrer">Follow along on Instagram <Arrow diagonal /></a>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/our-work">Our work</a>
            <a href="/our-process">Our process</a>
            <a href="/internship">Internship</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#wall-murals">Wall murals</a>
            <a href="/services#custom-paintings">Custom paintings</a>
            <a href="/services#3d-relief-artwork">3D relief artwork</a>
            <a href="/services#grc-sculptures">GRC sculptures</a>
            <a href="/services#facade-art">Facade art</a>
            <a href="/services#interior-installations">Interior installations</a>
          </div>
          <div className="footer-links">
            <h3>Find us</h3>
            <span>Chennai, India</span>
            <a href="mailto:artemclava0106@gmail.com">artemclava0106@gmail.com</a>
            <a href="tel:+916383283731">+91 6383283731</a>
          </div>
          <div className="footer-note">
            <span className="footer-star" aria-hidden="true">✳</span>
            <p>Creative spaces.<br /><em>Happier lives.</em></p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Artem Clava India. All rights reserved.</span>
          <a href="#main-content">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}

function InternshipPage({ menuOpen, setMenuOpen }) {
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    document.title = "Internship | Artem Clava";
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="/" aria-label="Artem Clava home">
          <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="internship-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className={`menu-icon ${menuOpen ? "is-open" : ""}`} aria-hidden="true"><i /><i /></span>
        </button>
        <nav className={`primary-navigation ${menuOpen ? "is-open" : ""}`} id="internship-navigation" aria-label="Main navigation">
          <a href="/" onClick={closeMenu}>Home</a>
          <ServiceMenu onNavigate={closeMenu} />
          <a href="/our-work" onClick={closeMenu}>Our work</a>
          <a href="/our-process" onClick={closeMenu}>Our process</a>
          <a href="/internship" onClick={closeMenu} aria-current="page">Internship</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="internship-hero" aria-labelledby="internship-title">
          <img src={IMAGE("mural-in-progress.jpg")} alt="Artist creating a mural by hand" fetchpriority="high" />
          <div className="internship-hero-shade" />
          <div className="internship-hero-copy">
            <p className="eyebrow">Intern at Artem Clava</p>
            <h1 id="internship-title">Learn by making.<br /><em>Grow through art.</em></h1>
            <p>Join our creative studio to gain hands-on experience across art, design, fabrication and project delivery.</p>
          </div>
        </section>

        <section className="internship-section">
          <div className="internship-intro">
            <p className="eyebrow">The experience</p>
            <h2>Work alongside<br /><em>creative minds.</em></h2>
            <p>Internships are offered across design, mural painting, illustration, 3D work and studio operations. Applications are reviewed based on availability and project needs.</p>
            <div className="internship-benefits">
              <div><span>01</span><strong>Hands-on learning</strong></div>
              <div><span>02</span><strong>Creative mentorship</strong></div>
              <div><span>03</span><strong>Real project experience</strong></div>
            </div>
          </div>
          <div className="internship-form-wrap">
            <p className="eyebrow">Application</p>
            <h3>Tell us about yourself.</h3>
            <InternshipForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-about">
            <a className="brand footer-brand" href="/">
              <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
            </a>
            <p>Where creativity meets considered living. Handcrafted art and installations for spaces across India.</p>
            <a className="footer-social" href="https://www.instagram.com/artemclava/" target="_blank" rel="noreferrer">Follow along on Instagram <Arrow diagonal /></a>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/our-work">Our work</a>
            <a href="/our-process">Our process</a>
            <a href="/internship">Internship</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#wall-murals">Wall murals</a>
            <a href="/services#custom-paintings">Custom paintings</a>
            <a href="/services#3d-relief-artwork">3D relief artwork</a>
            <a href="/services#grc-sculptures">GRC sculptures</a>
            <a href="/services#facade-art">Facade art</a>
            <a href="/services#interior-installations">Interior installations</a>
          </div>
          <div className="footer-links">
            <h3>Find us</h3>
            <span>Chennai, India</span>
            <a href="mailto:artemclava0106@gmail.com">artemclava0106@gmail.com</a>
            <a href="tel:+916383283731">+91 6383283731</a>
          </div>
          <div className="footer-note">
            <span className="footer-star" aria-hidden="true">✳</span>
            <p>Creative spaces.<br /><em>Happier lives.</em></p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Artem Clava India. All rights reserved.</span>
          <a href="#main-content">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}

function ContactPage({ site, menuOpen, setMenuOpen }) {
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    document.title = "Contact | Artem Clava";
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="/" aria-label="Artem Clava home">
          <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="contact-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className={`menu-icon ${menuOpen ? "is-open" : ""}`} aria-hidden="true"><i /><i /></span>
        </button>
        <nav className={`primary-navigation ${menuOpen ? "is-open" : ""}`} id="contact-navigation" aria-label="Main navigation">
          <a href="/" onClick={closeMenu}>Home</a>
          <ServiceMenu onNavigate={closeMenu} />
          <a href="/our-work" onClick={closeMenu}>Our work</a>
          <a href="/our-process" onClick={closeMenu}>Our process</a>
          <a href="/internship" onClick={closeMenu}>Internship</a>
          <a href="/contact" onClick={closeMenu} aria-current="page">Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="contact-hero" aria-labelledby="contact-title">
          <img src={IMAGE("botanical-bedroom-mural.jpg")} alt="Finished bespoke mural in a living space" fetchpriority="high" />
          <div className="contact-hero-shade" />
          <div className="contact-hero-copy">
            <p className="eyebrow">Start a conversation</p>
            <h1 id="contact-title">Let’s create<br /><em>something extraordinary.</em></h1>
            <p>Tell us about your space and the artwork you have in mind. Our studio will guide you through the next step.</p>
          </div>
        </section>

        <section className="contact-page-section">
          <div className="contact-page-intro">
            <p className="eyebrow">Your space, your story</p>
            <h2>How can we<br /><em>help you?</em></h2>
            <p>Share a few details and we’ll get back to you with ideas, guidance and a thoughtful next step.</p>
            <div className="contact-page-details">
              <a href="mailto:artemclava0106@gmail.com">
                <span>Email</span>
                <strong>artemclava0106@gmail.com</strong>
              </a>
              <a href="tel:+916383283731">
                <span>Phone</span>
                <strong>+91 6383283731</strong>
              </a>
              <a href="https://wa.me/916383283731?text=Hi%20Artem%20Clava%2C%20I%20would%20like%20to%20enquire%20about%20a%20project" target="_blank" rel="noreferrer">
                <span>WhatsApp</span>
                <strong>Message the studio <Arrow diagonal /></strong>
              </a>
            </div>
          </div>
          <div className="contact-page-form"><Enquiry services={site.services} /></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-about">
            <a className="brand footer-brand" href="/">
              <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
            </a>
            <p>Where creativity meets considered living. Handcrafted art and installations for spaces across India.</p>
            <a className="footer-social" href="https://www.instagram.com/artemclava/" target="_blank" rel="noreferrer">Follow along on Instagram <Arrow diagonal /></a>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/our-work">Our work</a>
            <a href="/our-process">Our process</a>
            <a href="/internship">Internship</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#wall-murals">Wall murals</a>
            <a href="/services#custom-paintings">Custom paintings</a>
            <a href="/services#3d-relief-artwork">3D relief artwork</a>
            <a href="/services#grc-sculptures">GRC sculptures</a>
            <a href="/services#facade-art">Facade art</a>
            <a href="/services#interior-installations">Interior installations</a>
          </div>
          <div className="footer-links">
            <h3>Find us</h3>
            <span>Chennai, India</span>
            <a href="mailto:artemclava0106@gmail.com">artemclava0106@gmail.com</a>
            <a href="tel:+916383283731">+91 6383283731</a>
          </div>
          <div className="footer-note">
            <span className="footer-star" aria-hidden="true">✳</span>
            <p>Creative spaces.<br /><em>Happier lives.</em></p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Artem Clava India. All rights reserved.</span>
          <a href="#main-content">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  const [site, setSite] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [activeProject, setActiveProject] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    fetch("/api/site")
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load studio details.");
        return response.json();
      })
      .then(setSite)
      .catch(() => setLoadError("We couldn't load the studio details. Please refresh to try again."));
    const updatePathname = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", updatePathname);
    return () => window.removeEventListener("popstate", updatePathname);
  }, []);

  useEffect(() => {
    if (pathname === "/services" || pathname === "/services/") {
      document.title = "Services | Artem Clava";
    } else if (pathname === "/our-work" || pathname === "/our-work/") {
      document.title = "Our Work | Artem Clava";
    } else if (pathname === "/our-process" || pathname === "/our-process/") {
      document.title = "Our Process | Artem Clava";
    } else if (pathname === "/contact" || pathname === "/contact/") {
      document.title = "Contact | Artem Clava";
    } else if (pathname === "/internship" || pathname === "/internship/") {
      document.title = "Internship | Artem Clava";
    } else {
      document.title = "Artem Clava | Luxury Art for Inspired Living";
    }
  }, [pathname]);

  const closeMenu = () => setMenuOpen(false);

  if (loadError) return <p className="loading error-message" role="alert">{loadError}</p>;
  if (!site) return <p className="loading">Preparing something beautiful…</p>;
  if (pathname === "/services" || pathname === "/services/") {
    return <ServicesPage site={site} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />;
  }
  if (pathname === "/our-work" || pathname === "/our-work/") {
    return (
      <WorkPage
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        activeProject={activeProject}
        setActiveProject={setActiveProject}
      />
    );
  }
  if (pathname === "/our-process" || pathname === "/our-process/") {
    return <ProcessPage menuOpen={menuOpen} setMenuOpen={setMenuOpen} />;
  }
  if (pathname === "/internship" || pathname === "/internship/") {
    return <InternshipPage menuOpen={menuOpen} setMenuOpen={setMenuOpen} />;
  }
  if (pathname === "/contact" || pathname === "/contact/") {
    return <ContactPage site={site} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />;
  }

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
          <ServiceMenu onNavigate={closeMenu} />
          <a href="/our-work" onClick={closeMenu}>Our work</a>
          <a href="/our-process" onClick={closeMenu}>Our process</a>
          <a href="/internship" onClick={closeMenu}>Internship</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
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
              <a className="button button-gold" href="/contact">Start a project enquiry <Arrow /></a>
              <a className="hero-text-link" href="/our-work">Discover our work <Arrow diagonal /></a>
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
                <a className="service-link" href="/contact" aria-label={`Enquire about ${service.title}`}>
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
            <a className="button button-gold" href="/contact">Let’s make it yours <Arrow /></a>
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
            <a href="/our-work">Our work</a>
            <a href="/our-process">Our process</a>
            <a href="/internship">Internship</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#wall-murals">Wall murals</a>
            <a href="/services#custom-paintings">Custom paintings</a>
            <a href="/services#3d-relief-artwork">3D relief artwork</a>
            <a href="/services#grc-sculptures">GRC sculptures</a>
            <a href="/services#facade-art">Facade art</a>
            <a href="/services#interior-installations">Interior installations</a>
          </div>
          <div className="footer-links">
            <h3>Find us</h3>
            <span>Chennai, India</span>
            <a href="mailto:artemclava0106@gmail.com">artemclava0106@gmail.com</a>
            <a href="tel:+916383283731">+91 6383283731</a>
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
