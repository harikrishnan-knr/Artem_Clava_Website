import { useEffect, useState } from "react";

const INTERIOR_PROJECT_IMAGES = Array.from({ length: 51 }, (_, index) => index + 1)
  .filter((imageNumber) => imageNumber !== 18);

const PROJECTS = INTERIOR_PROJECT_IMAGES.map((imageNumber, index) => ({
  title: `Interior Design Project ${String(index + 1).padStart(2, "0")}`,
  category: "Interior design · Bespoke space",
  image: `wall-painting/wall-${imageNumber}.jpg`,
  description: "A thoughtfully planned interior design project created to bring character, warmth and function to the space.",
}));

const IMAGE = (filename) => `/artwork/${filename}`;

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

function SocialLinks() {
  return (
    <div className="footer-social-links" aria-label="Artem Clava social media">
      <a
        href="https://www.linkedin.com/company/artem-calva/"
        target="_blank"
        rel="noreferrer"
        aria-label="Artem Clava on LinkedIn"
        title="LinkedIn"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5.2 3.9A2.2 2.2 0 1 1 5.2 8.3a2.2 2.2 0 0 1 0-4.4ZM3.4 9.8h3.6V20H3.4V9.8Zm5.8 0h3.4v1.4h.1c.5-.9 1.7-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5V20h-3.6v-4.6c0-1.1 0-2.5-1.6-2.5s-1.8 1.2-1.8 2.4V20H9.2V9.8Z" />
        </svg>
      </a>
      <a
        href="https://www.instagram.com/artemclava.india?gwpx=MWZjaGlxbHUxbmNwZw=="
        target="_blank"
        rel="noreferrer"
        aria-label="Artem Clava on Instagram"
        title="Instagram"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7.7 2h8.6A5.7 5.7 0 0 1 22 7.7v8.6a5.7 5.7 0 0 1-5.7 5.7H7.7A5.7 5.7 0 0 1 2 16.3V7.7A5.7 5.7 0 0 1 7.7 2Zm0 2A3.7 3.7 0 0 0 4 7.7v8.6A3.7 3.7 0 0 0 7.7 20h8.6a3.7 3.7 0 0 0 3.7-3.7V7.7A3.7 3.7 0 0 0 16.3 4H7.7Zm8.9 1.3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
        </svg>
      </a>
      <a
        href="https://in.pinterest.com/artemclava/"
        target="_blank"
        rel="noreferrer"
        aria-label="Artem Clava on Pinterest"
        title="Pinterest"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.1 2C6.6 2 3 6 3 10.7c0 3.2 1.8 5.1 2.9 5.1.4 0 .7-1.2.7-1.6 0-.4-1-1.2-1-3 0-3.6 2.7-6.9 7.1-6.9 3.4 0 5.9 2 5.9 5.5 0 2.7-1.1 7.7-4.6 7.7-1.2 0-2.2-.9-2.2-2.1 0-1.8 1.3-3.6 1.3-5.5 0-3.2-4.5-2.6-4.5 1.2 0 1.1.4 1.8.4 1.8L6.8 19c-.5 2.1-.2 4.7-.1 5 .1.1.1.1.2.1.2-.1 2.2-2.7 2.9-5.2l1-3.8c.5 1 1.9 1.8 3.4 1.8 5.2 0 8.8-4.7 8.8-10.8C23 3.1 17.8 2 12.1 2Z" />
        </svg>
      </a>
    </div>
  );
}

function Enquiry({ services }) {
  const empty = {
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  };
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ kind: "idle", text: "" });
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
        text: `Thank you. Your enquiry has been received.${emailNotice}`,
      });
    } catch {
      setStatus({ kind: "error", text: "We couldn't reach the studio. Please try again shortly." });
    }
  };

  return (
    <form className="enquiry-form" onSubmit={send}>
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
      <label className="form-message">
        Tell us a little about your space
        <textarea rows={4} value={form.message} onChange={update("message")} required />
      </label>
      <div className="form-submit">
        <button className="button button-dark" type="submit" disabled={status.kind === "busy"}>
          {status.kind === "busy" ? "Sending…" : "Send an enquiry"} <Arrow />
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
    "wall-painting/wall-46.jpg",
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
          <a href="/services#interior-design" onClick={closeMenu} aria-current="page">Interior design</a>
          <a href="/our-work" onClick={closeMenu}>Our work</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="services-hero" aria-labelledby="services-title">
          <img src={IMAGE("wall-painting/wall-46.jpg")} alt="Thoughtfully designed interior" fetchpriority="high" />
          <div className="services-hero-shade" />
          <div className="services-hero-copy">
            <p className="eyebrow">Our services</p>
            <h1 id="services-title">Interiors made to belong<br /><em>to your life.</em></h1>
            <p>{site.about}</p>
            <a className="button button-gold" href="/contact">Discuss your project <Arrow /></a>
          </div>
        </section>

        <section className="services-detail-section">
          <div className="services-detail-heading">
            <p className="eyebrow">What we create</p>
            <h2>One thoughtful way to<br /><em>bring a space to life.</em></h2>
          </div>
          <div className="services-detail-list">
            {site.services.map((service, index) => (
              <article
                className="services-detail-card"
                id="interior-design"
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

        <section className="interior-gallery-section" aria-labelledby="interior-gallery-title">
          <div className="interior-gallery-heading">
            <p className="eyebrow">Interior design gallery</p>
            <h2 id="interior-gallery-title">Explore our <em>interior projects.</em></h2>
          </div>
          <div className="interior-gallery-grid">
            {PROJECTS.map((project, index) => (
              <figure className="interior-gallery-card" key={project.image}>
                <img src={IMAGE(project.image)} alt={project.title} loading={index < 6 ? "eager" : "lazy"} />
                <figcaption>
                  <span>{project.category}</span>
                  <strong>{project.title}</strong>
                </figcaption>
              </figure>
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
            <SocialLinks />
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/">Home</a>
            <a href="/our-work">Our work</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#interior-design">Interior design</a>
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
          <a href="/services#interior-design" onClick={closeMenu}>Interior design</a>
          <a href="/our-work" onClick={closeMenu} aria-current="page">Our work</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="work-hero" aria-labelledby="work-title">
          <img src={IMAGE("wall-painting/wall-29.jpg")} alt="Bespoke contemporary interior" fetchpriority="high" />
          <div className="work-hero-shade" />
          <div className="work-hero-copy">
            <p className="eyebrow">Selected projects</p>
            <h1 id="work-title">Spaces transformed<br /><em>by thoughtful design.</em></h1>
            <p>A collection of bespoke interior design projects created for homes and hospitality spaces.</p>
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
            <SocialLinks />
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/">Home</a>
            <a href="/our-work">Our work</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#interior-design">Interior design</a>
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
          <a href="/services#interior-design" onClick={closeMenu}>Interior design</a>
          <a href="/our-work" onClick={closeMenu}>Our work</a>
          <a href="/contact" onClick={closeMenu} aria-current="page">Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="contact-hero" aria-labelledby="contact-title">
          <img src={IMAGE("wall-painting/wall-46.jpg")} alt="Floral mural in a welcoming dining space" fetchpriority="high" />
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
            <SocialLinks />
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/our-work">Our work</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#interior-design">Interior design</a>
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
    } else if (pathname === "/contact" || pathname === "/contact/") {
      document.title = "Contact | Artem Clava";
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
          <a href="/services#interior-design" onClick={closeMenu}>Interior design</a>
          <a href="/our-work" onClick={closeMenu}>Our work</a>
          <a href="/contact" onClick={closeMenu}>Contact</a>
        </nav>
        <a className="header-cta" href="/contact">Get a quote <Arrow /></a>
      </header>

      <main id="main-content">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <img
            className="hero-image"
            src={IMAGE("wall-painting/wall-26.jpg")}
            alt="Contemporary interior with a bold botanical feature wall"
            fetchpriority="high"
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow hero-eyebrow">Interior design · Bespoke interiors</p>
            <h1 id="hero-title">Thoughtful interiors<br />for <em>inspired living.</em></h1>
            <p className="hero-description">{site.tagline} Bespoke work, thoughtfully made for your space.</p>
            <div className="hero-actions">
              <a className="button button-gold" href="/contact">Start a project enquiry <Arrow /></a>
              <a className="hero-text-link" href="/our-work">Discover our work <Arrow diagonal /></a>
            </div>
          </div>
          <div className="hero-signature"><span>✳</span> Signature interior design experience</div>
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
              <span className="work-count">01 — {String(PROJECTS.length).padStart(2, "0")}</span>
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


        <section className="studio-note">
          <img src={IMAGE("pinterest/pinterest-3.jpg")} alt="Monochrome botanical fine art" loading="lazy" />
          <div className="studio-note-shade" />
          <div className="studio-note-copy">
            <p className="eyebrow">The Artem Clava difference</p>
            <h2>Thoughtful art.<br /><em>Lasting feeling.</em></h2>
            <p>Original ideas, skilled hands and an eye for the details that make a space feel like yours.</p>
            <a className="button button-gold" href="/contact">Let’s make it yours <Arrow /></a>
          </div>
        </section>

      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-about">
            <a className="brand footer-brand" href="#home">
              <img className="brand-logo" src="/logo.jpeg" alt="Artem Clava — Luxury Wall Art" />
            </a>
            <p>Where creativity meets considered living. Handcrafted art and installations for spaces across India.</p>
            <SocialLinks />
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="/our-work">Our work</a>
            <a href="/contact">Contact</a>
          </div>
          <div className="footer-links footer-services">
            <h3>Services</h3>
            <a href="/services#interior-design">Interior design</a>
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
