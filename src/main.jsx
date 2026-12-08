import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useInView,
  useScroll,
  useSpring,
} from "motion/react";
import "../styles.css";

const bookingRoute = /\/booking\/?$/.test(window.location.pathname);
const appBase = bookingRoute
  ? window.location.pathname.replace(/booking\/?$/, "")
  : window.location.pathname.replace(/[^/]*$/, "");
const bookingUrl = "https://wa.me/919090535119?text=";
const serviceAsk = `${bookingUrl}${encodeURIComponent("Hi, I'd like to ask about services at Dhanne's salon.")}`;
const contactUrl = `${bookingUrl}${encodeURIComponent("Hi, I'd like to get in touch with Dhanne's salon.")}`;
const bookingPath = (serviceId) => `${appBase}booking/${serviceId ? `?service=${encodeURIComponent(serviceId)}` : ""}`;

const services = [
  {
    id: "hair",
    number: "01",
    label: "Hair",
    title: <>Made for your<br /><em>everyday best.</em></>,
    description: "A fresh cut, a smooth finish, or a little new colour. Let's find your next look.",
    items: ["Haircuts & styling", "Hair spa & treatments", "Colour, smoothening & extensions"],
    image: "https://images.unsplash.com/photo-1675034743339-0b0747047727?auto=format&fit=crop&w=1400&q=88",
    alt: "A stylist working with a salon client",
    caption: "Illustrative photo · Hair services",
    message: "Hi, I'd like to ask about hair services at Dhanne's salon.",
  },
  {
    id: "skin",
    number: "02",
    label: "Skin & spa",
    title: <>A moment to<br /><em>unwind.</em></>,
    description: "Take a pause with a facial, a clean-up, or a little time for yourself.",
    items: ["Facials & clean-ups", "Threading & waxing", "Relaxing massage chairs"],
    image: "https://images.unsplash.com/photo-1761718210089-ba3bb5ccb54f?auto=format&fit=crop&w=1400&q=88",
    alt: "A client receiving a relaxing facial treatment",
    caption: "Illustrative photo · Skin and spa",
    message: "Hi, I'd like to ask about skin and spa services at Dhanne's salon.",
  },
  {
    id: "nails",
    number: "03",
    label: "Nails",
    title: <>The finishing<br /><em>touch.</em></>,
    description: "Take care of hands and feet with a manicure, pedicure, or nail extensions.",
    items: ["Aroma & premium manicure", "Pedicure", "Acrylic nail extensions"],
    image: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=1400&q=88",
    alt: "A close-up of a neatly finished manicure",
    caption: "Illustrative photo · Nail care",
    message: "Hi, I'd like to ask about nail services at Dhanne's salon.",
  },
  {
    id: "bridal",
    number: "04",
    label: "Bridal & grooming",
    title: <>Ready for your<br /><em>big moment.</em></>,
    description: "Bridal makeup, reception looks and groom makeovers, planned around your occasion.",
    items: ["Bridal makeup & trials", "Reception and party looks", "Groom makeover packages"],
    image: "https://images.unsplash.com/photo-1695972774868-c43c29717945?auto=format&fit=crop&w=1400&q=88",
    alt: "A South Asian bride in a red and gold outfit",
    caption: "Illustrative photo · Bridal styling",
    message: "Hi, I'd like to ask about bridal or groom services at Dhanne's salon.",
  },
];

const branches = {
  nayapalli: {
    name: "Nayapalli",
    address: ["Top Floor, Arjun Market Complex, Plot No. 730", "Near Chilika Residency, Beherasahi", "Bhubaneswar, Odisha 751012"],
    directions: "https://maps.app.goo.gl/zJTAbq5GxmcMqFhC6",
    phone: "+91 90905 35119",
    tel: "+919090535119",
  },
  tamando: {
    name: "Tamando",
    address: ["3286, NH-16, Tamando Bazar", "Near DN Regalia Mall", "Bhubaneswar, Odisha"],
    directions: "https://www.google.com/maps/search/?api=1&query=3286%20NH-16%20Tamando%20Bazar%2C%20Bhubaneswar",
    phone: "+91 87480 28368",
    tel: "+918748028368",
  },
};

const easeOut = [0.22, 1, 0.36, 1];
const revealTransition = { duration: 0.68, ease: easeOut };
const revealHidden = { opacity: 0, y: 22, filter: "blur(7px)" };
const revealVisible = { opacity: 1, y: 0, filter: "blur(0px)" };
const headingGroupVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055, delayChildren: 0.025 } },
};
const headingWordVariants = {
  hidden: { opacity: 0, y: 15, filter: "blur(5px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.52, ease: easeOut } },
};

function Reveal({ children, className = "", delay = 0, trigger = "view", as: Component = motion.div, ...props }) {
  const reduceMotion = useReducedMotion();
  return (
    <Component
      className={className}
      initial={reduceMotion ? false : revealHidden}
      animate={trigger === "load" ? revealVisible : undefined}
      whileInView={trigger === "view" && !reduceMotion ? revealVisible : undefined}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -48px 0px" }}
      transition={{ ...revealTransition, delay }}
      {...props}
    >
      {children}
    </Component>
  );
}

function splitHeadingWords(children, parentKey = "heading") {
  return React.Children.map(children, (child, childIndex) => {
    const key = `${parentKey}-${childIndex}`;
    if (typeof child === "string" || typeof child === "number") {
      return String(child).split(/(\s+)/).map((part, partIndex) => {
        if (!part) return null;
        if (/^\s+$/.test(part)) return part;
        return <motion.span className="heading-word" variants={headingWordVariants} key={`${key}-${partIndex}`}>{part}</motion.span>;
      });
    }
    if (React.isValidElement(child) && child.props?.children != null) {
      return React.cloneElement(child, { children: splitHeadingWords(child.props.children, key) });
    }
    return child;
  });
}

function StaggeredHeading({ as = "h2", children, trigger = "view", ...props }) {
  const reduceMotion = useReducedMotion();
  const Heading = motion[as];
  return (
    <Heading
      variants={headingGroupVariants}
      initial={reduceMotion ? false : "hidden"}
      animate={trigger === "load" ? "visible" : undefined}
      whileInView={trigger === "view" && !reduceMotion ? "visible" : undefined}
      viewport={{ once: true, amount: 0.42, margin: "0px 0px -28px 0px" }}
      {...props}
    >
      {splitHeadingWords(children)}
    </Heading>
  );
}

function ScrollProgress() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 30, restDelta: 0.001 });
  if (reduceMotion) return null;
  return <motion.div className="reading-progress" style={{ scaleX: progress }} aria-hidden="true" />;
}

function Brand({ footer = false, homeHref = "/" }) {
  return (
    <a className={`brand${footer ? " footer-brand" : ""}`} href={homeHref} aria-label="Dhanne's salon home">
      <span className="brand-monogram" aria-hidden="true">D.</span>
      <span className="brand-name">Dhanne's<span>PROFESSIONAL UNISEX SALON &amp; SPA</span></span>
    </a>
  );
}

function Header({ bookingPage = false, footerVisible = false }) {
  const reduceMotion = useReducedMotion();
  const isContact = bookingPage || footerVisible;
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);
  return (
    <>
      <div className="topline"><span>BHUBANESWAR, ODISHA</span><span>OPEN DAILY · 9:00 AM—9:00 PM</span><span>HAIR · SKIN · BEAUTY</span></div>
      <header className="site-header">
        <Brand homeHref={bookingPage ? appBase : `${appBase}#top`} />
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="primary-nav" onClick={() => setMenuOpen((open) => !open)}>
          <span className="menu-toggle-lines" aria-hidden="true" />
          <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
        </button>
        <nav className={`primary-nav${menuOpen ? " is-open" : ""}`} id="primary-nav" aria-label="Main navigation">
          <a href={bookingPage ? `${appBase}#services` : "#services"} onClick={closeMenu}>Services</a>
          <a href={bookingPage ? `${appBase}#the-salon` : "#the-salon"} onClick={closeMenu}>Our salon</a>
          <a href={bookingPage ? `${appBase}#bridal` : "#bridal"} onClick={closeMenu}>Bridal</a>
          <a href={bookingPage ? `${appBase}#visit` : "#visit"} onClick={closeMenu}>Find us</a>
        </nav>
        <motion.a className="button button-small button-dark nav-book" href={isContact ? contactUrl : bookingPath()} target={isContact ? "_blank" : undefined} rel={isContact ? "noreferrer" : undefined} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 420, damping: 24 }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              className="nav-book-label"
              key={isContact ? "contact" : "book"}
              initial={reduceMotion ? false : { opacity: 0, y: 5, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(2px)" }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: easeOut }}
            >{isContact ? "Contact" : "Book now"}</motion.span>
          </AnimatePresence>
          <span aria-hidden="true">↗</span>
        </motion.a>
      </header>
    </>
  );
}

function HeroTopography() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className="hero-topography"
      aria-hidden="true"
      animate={reduceMotion ? undefined : { x: [0, 6, 0], y: [0, -5, 0] }}
      transition={reduceMotion ? undefined : { duration: 32, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function Hero() {
  const visual = useRef(null);
  const reduceMotion = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 90, damping: 22 });
  const y = useSpring(useMotionValue(0), { stiffness: 90, damping: 22 });
  const moveImage = (event) => {
    if (reduceMotion || event.pointerType !== "mouse" || !visual.current) return;
    const bounds = visual.current.getBoundingClientRect();
    x.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 9);
    y.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 9);
  };
  const resetImage = () => { x.set(0); y.set(0); };

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <HeroTopography />
      <Reveal className="hero-copy" trigger="load">
        <p className="eyebrow"><span className="eyebrow-mark">✳</span> A little more you</p>
        <StaggeredHeading as="h1" id="hero-title" trigger="load">Hair, skin<br />&amp; beauty in<br /><em>Bhubaneswar.</em></StaggeredHeading>
        <p className="hero-description">Hair, skin, nails and bridal styling for everyday care and special occasions.</p>
        <div className="hero-actions">
          <motion.a className="button button-dark" href={contactUrl} target="_blank" rel="noreferrer" whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 380, damping: 24 }}>Contact <span aria-hidden="true">↗</span></motion.a>
          <a className="text-link" href="#services">Discover our services <span aria-hidden="true">↓</span></a>
        </div>
        <div className="hero-proof"><span className="proof-stars" aria-label="Rated 4.9 out of 5">★★★★★</span><span><strong>4.9 on Google</strong><br />From 1,400+ reviews</span></div>
      </Reveal>
      <motion.figure className="hero-visual" ref={visual} onPointerMove={moveImage} onPointerLeave={resetImage} initial={reduceMotion ? false : revealHidden} animate={revealVisible} transition={{ ...revealTransition, delay: 0.12 }}>
        <motion.img className="hero-image" src="https://images.unsplash.com/photo-1675034743339-0b0747047727?auto=format&fit=crop&w=1800&q=88" alt="Hair salon styling stations and mirrors" fetchPriority="high" style={{ x, y }} />
      </motion.figure>
    </section>
  );
}

function TrustBand() {
  return (
    <Reveal className="trust-band" aria-label="Salon information">
      <div><span className="trust-label">A WARM WELCOME</span><strong>Unisex services</strong></div>
      <div><span className="trust-label">HERE FOR YOU</span><strong>Open every day</strong></div>
      <div><span className="trust-label">TWO NEIGHBOURHOODS</span><strong>Nayapalli · Tamando</strong></div>
      <div><span className="trust-label">LET'S MAKE A PLAN</span><strong><a href={serviceAsk} target="_blank" rel="noreferrer">Message us ↗</a></strong></div>
    </Reveal>
  );
}

function ServicePanel({ service }) {
  const reduceMotion = useReducedMotion();
  const listVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.075, delayChildren: 0.08 } },
  };
  const itemVariants = {
    hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y: 9 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: easeOut } },
  };
  return (
    <motion.div
      className="service-panel"
      id="service-panel"
      role="tabpanel"
      aria-labelledby={`tab-${service.id}`}
      aria-live="polite"
      tabIndex="0"
      key={service.id}
      initial={reduceMotion ? false : { opacity: 0, y: 14, filter: "blur(5px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -8, filter: "blur(4px)" }}
      transition={{ duration: reduceMotion ? 0 : 0.38, ease: easeOut }}
    >
      <div className="service-panel-copy">
        <p className="service-panel-kicker">{service.number} / {service.label}</p>
        <StaggeredHeading as="h3">{service.title}</StaggeredHeading>
        <p className="service-panel-description">{service.description}</p>
        <motion.ul className="service-list" aria-label={`${service.label} services`} variants={listVariants} initial="hidden" animate="visible">
          {service.items.map((item) => <motion.li key={item} variants={itemVariants}>{item}</motion.li>)}
        </motion.ul>
        <motion.a className="text-link service-book-link" href={bookingPath(service.id)} whileHover={reduceMotion ? undefined : { x: 4 }} transition={{ type: "spring", stiffness: 350, damping: 24 }}>
          Book {service.label.toLowerCase()} <span aria-hidden="true">↗</span>
        </motion.a>
      </div>
      <motion.figure className="service-panel-figure" layout="position" transition={{ type: "spring", stiffness: 250, damping: 28 }}>
        <div className="service-panel-image-wrap">
          <motion.img className="service-panel-image" src={service.image} alt={service.alt} loading="lazy" initial={reduceMotion ? false : { scale: 1.045 }} animate={{ scale: 1 }} transition={{ duration: 0.7, ease: easeOut }} />
        </div>
        <figcaption className="photo-caption">{service.caption}</figcaption>
      </motion.figure>
    </motion.div>
  );
}

function Services() {
  const [activeService, setActiveService] = useState(services[0]);
  const selectService = (service) => setActiveService(service);
  const onTabKeyDown = (event, index) => {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % services.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + services.length) % services.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = services.length - 1;
    else return;
    event.preventDefault();
    selectService(services[next]);
    document.getElementById(`tab-${services[next].id}`)?.focus();
  };

  return (
    <section className="services section-wrap" id="services" aria-labelledby="services-title">
      <Reveal className="section-intro">
        <p className="eyebrow">01 / YOUR VISIT, YOUR WAY</p>
        <div className="section-intro-row"><StaggeredHeading as="h2" id="services-title">Good care,<br /><em>well considered.</em></StaggeredHeading><p>Whether you know exactly what you want or just need a little advice, our team is here to help you feel at home.</p></div>
      </Reveal>
      <Reveal className="service-explorer" delay={0.1}>
        <div className="service-choices" role="tablist" aria-label="Choose a service category">
          {services.map((service, index) => {
            const selected = activeService.id === service.id;
            return (
              <motion.button className={`service-tab${selected ? " is-active" : ""}`} type="button" role="tab" id={`tab-${service.id}`} aria-selected={selected} aria-controls="service-panel" tabIndex={selected ? 0 : -1} data-service={service.id} key={service.id} onClick={() => selectService(service)} onKeyDown={(event) => onTabKeyDown(event, index)} whileHover={{ y: -2 }} whileTap={{ scale: 0.985 }}>
                <span>{service.number}</span>{service.label}
                {selected && <motion.span className="tab-active-indicator" layoutId="active-service-indicator" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="tab-arrow" aria-hidden="true">↗</span>
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <ServicePanel key={activeService.id} service={activeService} />
        </AnimatePresence>
        <p className="price-note">Service recommendations and current pricing are available by message or consultation.</p>
      </Reveal>
    </section>
  );
}

function SalonStory() {
  return (
    <section className="salon-story" id="the-salon" aria-labelledby="story-title">
      <Reveal as={motion.figure} className="story-image">
        <motion.img src="https://images.unsplash.com/photo-1781450090585-1a511b7066d9?auto=format&fit=crop&w=1800&q=88" alt="Hair salon chairs and mirrors in an empty studio" loading="lazy" whileHover={{ scale: 1.035 }} transition={{ duration: 0.85, ease: easeOut }} />
        <figcaption>ILLUSTRATIVE SALON INTERIOR</figcaption>
      </Reveal>
      <Reveal className="story-copy" delay={0.1}>
        <p className="eyebrow">A SALON FOR EVERYDAY YOU</p>
        <StaggeredHeading as="h2" id="story-title">A little room<br /><em>to feel like you.</em></StaggeredHeading>
        <p>From a quick refresh to a longer appointment, settle in for thoughtful hair, skin and beauty care at your own pace.</p>
        <div className="story-detail"><span aria-hidden="true">✳</span><span>Hair, skin, nails and occasion services.</span></div>
        <a className="text-link" href="#visit">Find your nearest salon <span aria-hidden="true">↓</span></a>
      </Reveal>
    </section>
  );
}

function Bridal() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="bridal-section section-wrap" id="bridal" aria-labelledby="bridal-title">
      <Reveal className="bridal-copy">
        <p className="eyebrow">03 / FOR THE BIG MOMENTS</p>
        <StaggeredHeading as="h2" id="bridal-title">The day is yours.<br /><em>Feel every bit of it.</em></StaggeredHeading>
        <p>Bridal makeup, reception looks and groom makeovers, planned around the occasion and the person you're celebrating.</p>
        <motion.a className="button button-outline" href={bookingPath("bridal")} whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>Book a bridal visit <span aria-hidden="true">↗</span></motion.a>
      </Reveal>
      <Reveal as={motion.figure} className="bridal-figure" delay={0.12}>
        <div className="bridal-image"><motion.img src="https://images.unsplash.com/photo-1695972774868-c43c29717945?auto=format&fit=crop&w=1400&q=88" alt="A South Asian bride in a red and gold outfit" loading="lazy" whileHover={reduceMotion ? undefined : { scale: 1.035 }} transition={{ duration: 0.85, ease: easeOut }} /></div>
        <figcaption className="photo-caption">A look that still feels like you.</figcaption>
      </Reveal>
    </section>
  );
}

function Visit() {
  const [branchId, setBranchId] = useState("nayapalli");
  const branch = branches[branchId];
  return (
    <section className="visit-section" id="visit" aria-labelledby="visit-title">
      <Reveal className="visit-heading section-wrap"><p className="eyebrow">04 / COME FIND US</p><StaggeredHeading as="h2" id="visit-title">Your neighbourhood.<br /><em>Your salon.</em></StaggeredHeading></Reveal>
      <Reveal className="location-card section-wrap" delay={0.1}>
        <div className="location-photo"><motion.img src="https://images.unsplash.com/photo-1781450090585-1a511b7066d9?auto=format&fit=crop&w=1400&q=88" alt="Salon chairs and styling stations" loading="lazy" whileHover={{ scale: 1.035 }} transition={{ duration: 0.85, ease: easeOut }} /><span>ILLUSTRATIVE INTERIOR</span></div>
        <div className="location-details">
          <div className="location-topline"><span className="eyebrow">FIND YOUR NEAREST</span><div className="branch-switch" role="group" aria-label="Choose a salon location">
            {Object.entries(branches).map(([id, item]) => <motion.button key={id} type="button" className={`branch-button${branchId === id ? " is-active" : ""}`} aria-pressed={branchId === id} onClick={() => setBranchId(id)} whileTap={{ scale: 0.96 }}>{branchId === id && <motion.span className="branch-active-indicator" layoutId="active-branch-indicator" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}{item.name}</motion.button>)}
          </div></div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div className="branch-details" key={branchId} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -5, filter: "blur(3px)" }} transition={{ duration: 0.3, ease: easeOut }}>
              <h3 className="location-name">{branch.name}</h3>
              <address className="location-address">{branch.address.map((line) => <span key={line}>{line}</span>)}</address>
              <div className="location-facts"><div><span>OPEN DAILY</span><strong>9:00 am — 9:00 pm</strong></div><div><span>PARKING</span><strong>{branchId === "nayapalli" ? "Free parking available" : "Ask us about parking"}</strong></div><div><span>ACCESS</span><strong>{branchId === "nayapalli" ? "Top floor; no wheelchair access" : "Ask us about step-free access"}</strong></div></div>
              <div className="location-actions"><motion.a className="button button-dark directions-link" href={branch.directions} target="_blank" rel="noreferrer" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>Get directions <span aria-hidden="true">↗</span></motion.a><a className="text-link phone-link" href={`tel:${branch.tel}`}>Call {branch.phone}</a></div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

function Footer({ footerRef }) {
  return (
    <footer className="site-footer" ref={footerRef}>
      <Reveal className="footer-card">
        <div className="footer-card-brand">
          <Brand footer />
          <p className="footer-tagline">Hair, skin and beauty care in Bhubaneswar.</p>
        </div>
        <div className="footer-card-details" aria-label="Salon contact details">
          <div><span>VISIT</span><a className="footer-map" href={branches.nayapalli.directions} target="_blank" rel="noreferrer">Nayapalli, Bhubaneswar ↗</a></div>
          <div><span>CALL</span><a href={`tel:${branches.nayapalli.tel}`}>{branches.nayapalli.phone}</a></div>
          <div><span>HOURS</span><strong>Daily, 9 am—9 pm</strong></div>
        </div>
        <div className="footer-card-bottom">
          <span className="footer-copy">© Dhanne's professional unisex salon &amp; spa <span className="asset-note"> · Concept imagery shown</span></span>
          <a className="footer-message" href={bookingPath()} aria-label="Book now at Dhanne's salon">
            <span className="footer-message-logo" aria-hidden="true">D.</span>
            <span className="footer-message-label">Book now</span>
            <span className="footer-message-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </Reveal>
    </footer>
  );
}

function BookingServiceSelect({ value, options, onChange }) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, options.findIndex((option) => option.value === value)));
  const pickerRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (!pickerRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeys = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", handleKeys);
    const focusFrame = window.requestAnimationFrame(() => optionRefs.current[activeIndex]?.focus());
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", handleKeys);
      window.cancelAnimationFrame(focusFrame);
    };
  }, [open, activeIndex]);

  const moveActive = (direction) => {
    const nextIndex = (activeIndex + direction + options.length) % options.length;
    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="booking-picker" ref={pickerRef}>
      <button
        ref={triggerRef}
        className={`booking-select-trigger${open ? " is-open" : ""}`}
        id="booking-service-select"
        type="button"
        role="combobox"
        aria-labelledby="booking-service-label"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="booking-service-options"
        onClick={() => {
          setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)));
          setOpen((current) => !current);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)));
            setOpen(true);
          }
        }}
      >
        <span>{selectedOption.label}</span><span className="booking-select-chevron" aria-hidden="true"><i /></span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="booking-select-menu"
            id="booking-service-options"
            role="listbox"
            aria-labelledby="booking-service-label"
            initial={{ opacity: 0, y: -6, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: easeOut }}
          >
            {options.map((option, index) => (
              <motion.button
                ref={(element) => { optionRefs.current[index] = element; }}
                className={`booking-select-option${value === option.value ? " is-selected" : ""}`}
                type="button"
                role="option"
                aria-selected={value === option.value}
                key={option.value}
                initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : index * 0.035, ease: easeOut }}
                whileHover={reduceMotion ? undefined : { x: 3 }}
                whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                onFocus={() => setActiveIndex(index)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") { event.preventDefault(); moveActive(1); }
                  if (event.key === "ArrowUp") { event.preventDefault(); moveActive(-1); }
                  if (event.key === "Home") { event.preventDefault(); setActiveIndex(0); optionRefs.current[0]?.focus(); }
                  if (event.key === "End") { event.preventDefault(); setActiveIndex(options.length - 1); optionRefs.current[options.length - 1]?.focus(); }
                }}
                onClick={() => { onChange(option.value); setOpen(false); triggerRef.current?.focus(); }}
              >
                <span>{option.label}</span><span className="booking-option-number">{String(index + 1).padStart(2, "0")}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BookingDatePicker({ value, minDate, onChange }) {
  const reduceMotion = useReducedMotion();
  const initialDate = value ? new Date(`${value}T12:00:00`) : new Date();
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
  const pickerRef = useRef(null);
  const triggerRef = useRef(null);
  const activeDayRef = useRef(null);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayValue = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const selectedDate = value ? new Date(`${value}T12:00:00`) : null;
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(viewMonth);
  const firstWeekday = (new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1).getDay() + 6) % 7;
  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
  const days = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  const weekdayLabels = ["M", "T", "W", "T", "F", "S", "S"];
  const monthStart = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const earliestMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const previousDisabled = monthStart <= earliestMonth;
  const selectedLabel = selectedDate
    ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(selectedDate)
    : "Choose a date";

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (!pickerRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeys = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", handleKeys);
    const focusFrame = window.requestAnimationFrame(() => activeDayRef.current?.focus());
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", handleKeys);
      window.cancelAnimationFrame(focusFrame);
    };
  }, [open, viewMonth]);

  const dateValue = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const selectDate = (date) => {
    onChange(dateValue(date));
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="booking-picker booking-date-picker" ref={pickerRef}>
      <motion.button
        ref={triggerRef}
        className={`booking-date-trigger${open ? " is-open" : ""}${value ? " has-value" : ""}`}
        id="preferred-date-trigger"
        type="button"
        aria-labelledby="preferred-date-label"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="booking-calendar"
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.99 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
        onClick={() => {
          if (!open) {
            const focusDate = value ? new Date(`${value}T12:00:00`) : new Date();
            setViewMonth(new Date(focusDate.getFullYear(), focusDate.getMonth(), 1));
          }
          setOpen((current) => !current);
        }}
      >
        <span>{selectedLabel}</span>
        <span className="booking-calendar-icon" aria-hidden="true"><span /><i /></span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="booking-calendar-popover"
            id="booking-calendar"
            role="dialog"
            aria-label="Choose preferred date"
            initial={{ opacity: 0, y: -8, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -5, filter: "blur(2px)" }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: easeOut }}
          >
            <div className="booking-calendar-heading">
              <div>
                <span className="calendar-eyebrow">PICK YOUR DAY</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.strong
                    key={`${viewMonth.getFullYear()}-${viewMonth.getMonth()}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: reduceMotion ? 0 : 0.18, ease: easeOut }}
                  >{monthLabel}</motion.strong>
                </AnimatePresence>
              </div>
              <div className="calendar-month-actions">
                <motion.button type="button" aria-label="Previous month" disabled={previousDisabled} onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))} whileHover={reduceMotion ? undefined : { x: -1 }} whileTap={reduceMotion ? undefined : { scale: 0.92 }}>‹</motion.button>
                <motion.button type="button" aria-label="Next month" onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))} whileHover={reduceMotion ? undefined : { x: 1 }} whileTap={reduceMotion ? undefined : { scale: 0.92 }}>›</motion.button>
              </div>
            </div>
            <motion.div className="booking-calendar-grid" role="grid" aria-label={monthLabel} initial={reduceMotion ? false : "hidden"} animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.008 } } }}>
              {weekdayLabels.map((weekday, index) => <span className="calendar-weekday" role="columnheader" key={`${weekday}-${index}`}>{weekday}</span>)}
              {days.map((day, index) => {
                if (!day) return <span className="calendar-day calendar-day-empty" role="gridcell" aria-hidden="true" key={`empty-${index}`} />;
                const candidate = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
                const candidateValue = dateValue(candidate);
                const isSelected = candidateValue === value;
                const isToday = candidateValue === todayValue;
                const isDisabled = candidateValue < minDate;
                return (
                  <motion.span className="calendar-day" role="gridcell" key={candidateValue} variants={{ hidden: { opacity: 0, y: 3 }, visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.18, ease: easeOut } } }}>
                    <motion.button
                      ref={isSelected || (!value && isToday) ? activeDayRef : null}
                      className={`${isSelected ? "is-selected" : ""}${isToday ? " is-today" : ""}`}
                      type="button"
                      aria-label={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(candidate)}
                      aria-current={isToday ? "date" : undefined}
                      aria-pressed={isSelected}
                      disabled={isDisabled}
                      whileHover={!isDisabled && !reduceMotion ? { scale: 1.09 } : undefined}
                      whileTap={!isDisabled && !reduceMotion ? { scale: 0.91 } : undefined}
                      transition={{ type: "spring", stiffness: 440, damping: 24 }}
                      onClick={() => selectDate(candidate)}
                    >{day}</motion.button>
                  </motion.span>
                );
              })}
            </motion.div>
            <div className="booking-calendar-footer"><span>Appointments are open daily</span><motion.button type="button" onClick={() => { onChange(""); setOpen(false); }} whileHover={reduceMotion ? undefined : { x: 2 }}>Clear date</motion.button></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BookingPage() {
  const initialService = new URLSearchParams(window.location.search).get("service");
  const [form, setForm] = useState(() => ({
    service: services.some((service) => service.id === initialService) ? initialService : "hair",
    branch: "nayapalli",
    date: "",
    time: "10:00 am",
  }));
  const [previewReady, setPreviewReady] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [dateError, setDateError] = useState(false);
  const previewButtonRef = useRef(null);
  const confirmationButtonRef = useRef(null);
  const confirmationCardRef = useRef(null);
  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setPreviewReady(false);
  };
  const selectedService = services.find((service) => service.id === form.service) ?? services[0];
  const selectedBranch = branches[form.branch];
  const formattedDate = form.date
    ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${form.date}T12:00:00`))
    : "Choose a date";
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  useEffect(() => {
    if (!confirmationOpen) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    confirmationButtonRef.current?.focus();
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setConfirmationOpen(false);
        return;
      }
      if (event.key === "Tab") {
        const focusable = confirmationCardRef.current?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [confirmationOpen]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.date) {
      setDateError(true);
      document.getElementById("preferred-date-trigger")?.focus();
      return;
    }
    setDateError(false);
    setPreviewReady(true);
    setConfirmationOpen(true);
  };

  return (
    <div className="booking-page">
      <section className="booking-intro section-wrap" aria-labelledby="booking-page-title">
        <Reveal className="booking-intro-copy" trigger="load">
          <p className="eyebrow"><span className="eyebrow-mark">✳</span> A LITTLE TIME FOR YOU</p>
          <StaggeredHeading as="h1" id="booking-page-title" trigger="load">Make a little<br /><em>time for you.</em></StaggeredHeading>
          <p>Choose a service, a salon and a time that suits you. We’ll take it from here.</p>
        </Reveal>
        <Reveal className="booking-intro-note" trigger="load" delay={0.12}>
          <span className="booking-note-mark" aria-hidden="true">D.</span>
          <div>
            <span className="booking-note-label">YOUR VISIT, YOUR WAY</span>
            <p>Thoughtful hair, skin, nail and bridal care, at your own pace.</p>
            <span className="booking-note-locations">NAYAPALLI <i>·</i> TAMANDO</span>
          </div>
        </Reveal>
      </section>

      <section className="booking-layout section-wrap" id="booking-form" aria-label="Appointment details">
        <Reveal as={motion.div} className="booking-form-card" trigger="load">
          <div className="booking-card-heading">
            <span className="booking-step">01 <i>—</i> YOUR PREFERENCES</span>
            <h2>Plan your visit.</h2>
            <p>Pick what works for you. This preview won’t send or reserve anything.</p>
          </div>
          <form className="booking-form" onSubmit={handleSubmit}>
            <div className="booking-field">
              <span id="booking-service-label">What would you like to book?</span>
              <BookingServiceSelect value={form.service} options={services.map((service) => ({ value: service.id, label: service.label }))} onChange={(service) => update("service", service)} />
            </div>

            <fieldset className="booking-field booking-branch-field">
              <legend>Choose a salon</legend>
              <div className="booking-branches">
                {Object.entries(branches).map(([id, branch]) => (
                  <motion.button className={`booking-branch${form.branch === id ? " is-selected" : ""}`} type="button" key={id} aria-pressed={form.branch === id} onClick={() => update("branch", id)} whileHover={{ y: -2 }} whileTap={{ scale: 0.99 }} transition={{ type: "spring", stiffness: 400, damping: 26 }}>
                    <span>{branch.name}</span><small>{id === "nayapalli" ? "Beherasahi" : "Tamando Bazar"}</small>
                    <motion.span className="booking-branch-check" aria-hidden="true" key={form.branch === id ? "selected" : "empty"} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 460, damping: 24 }}>{form.branch === id ? "✓" : "＋"}</motion.span>
                  </motion.button>
                ))}
              </div>
            </fieldset>

            <div className="booking-date-time">
              <div className="booking-field">
                <span id="preferred-date-label">Preferred date</span>
                <BookingDatePicker value={form.date} minDate={minDate} onChange={(date) => { update("date", date); setDateError(false); }} />
                {dateError && <span className="booking-date-error" role="alert">Choose a date to preview your visit.</span>}
              </div>
              <fieldset className="booking-field booking-time-field">
                <legend>Preferred time</legend>
                <div className="booking-times">
                  {["10:00 am", "12:00 pm", "2:00 pm", "4:00 pm", "6:00 pm"].map((time) => (
                    <motion.button className={`booking-time${form.time === time ? " is-selected" : ""}`} type="button" key={time} aria-pressed={form.time === time} onClick={() => update("time", time)} whileHover={{ y: -1, scale: 1.035 }} whileTap={{ scale: 0.94 }} transition={{ type: "spring", stiffness: 420, damping: 25 }}>{time}</motion.button>
                  ))}
                </div>
              </fieldset>
            </div>
            <motion.button ref={previewButtonRef} className="button button-dark booking-submit" type="submit" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 380, damping: 24 }}>Preview your request <span aria-hidden="true">↗</span></motion.button>
          </form>
        </Reveal>

        <Reveal as={motion.aside} className="booking-summary" trigger="load" delay={0.14} aria-live="polite">
          <div className="summary-topline"><span>YOUR VISIT</span><span>DHANNE’S <i>✳</i></span></div>
          <div className="summary-content">
            <span className="summary-kicker">A MOMENT, JUST FOR YOU</span>
            <h2>{previewReady ? "Your visit, imagined." : "A little something to look forward to."}</h2>
            <p>{previewReady ? "This is a preview only. Nothing has been sent and no appointment is reserved." : "Your choices will come together here as you plan."}</p>
            <div className="summary-rule" />
            <dl className="summary-details">
              <div><dt>SERVICE</dt><dd>{selectedService.label}</dd></div>
              <div><dt>SALON</dt><dd>{selectedBranch.name}</dd></div>
              <div><dt>DATE</dt><dd>{formattedDate}</dd></div>
              <div><dt>TIME</dt><dd>{form.time}</dd></div>
            </dl>
          </div>
          <div className={`summary-note${previewReady ? " is-ready" : ""}`}>
            <span aria-hidden="true">{previewReady ? "✓" : "✳"}</span>
            {previewReady ? "Demo preview ready" : "No payment or booking is made here"}
          </div>
        </Reveal>
      </section>

      <Reveal className="booking-help section-wrap" trigger="view">
        <span>NEED A HAND?</span>
        <p>For questions about services or availability, <a href={serviceAsk} target="_blank" rel="noreferrer">message our team <span aria-hidden="true">↗</span></a></p>
      </Reveal>
      <AnimatePresence>
        {confirmationOpen && (
          <motion.div
            className="booking-confirmation-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: easeOut }}
            onClick={(event) => { if (event.target === event.currentTarget) setConfirmationOpen(false); }}
          >
            <motion.section
              className="booking-confirmation-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-confirmation-title"
              ref={confirmationCardRef}
              initial={{ opacity: 0, y: 24, scale: 0.97, filter: "blur(7px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 12, scale: 0.985, filter: "blur(4px)" }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              <button className="booking-confirmation-close" type="button" aria-label="Close preview" onClick={() => setConfirmationOpen(false)}>×</button>
              <div className="confirmation-seal" aria-hidden="true"><span>D.</span><i>✳</i></div>
              <p className="eyebrow">A MOMENT, JUST FOR YOU</p>
              <h2 id="booking-confirmation-title">Your visit preview<br /><em>is ready.</em></h2>
              <p className="confirmation-copy">Here’s how your salon visit could look. This is only a demo, so nothing has been sent and no time has been reserved.</p>
              <div className="confirmation-ticket">
                <span>{selectedService.label} <i>·</i> {selectedBranch.name}</span>
                <strong>{formattedDate}</strong>
                <span>{form.time} <i>·</i> Dhanne’s Salon &amp; Spa</span>
              </div>
              <button ref={confirmationButtonRef} className="button button-dark confirmation-done" type="button" onClick={() => setConfirmationOpen(false)}>Back to your details <span aria-hidden="true">↗</span></button>
              <span className="confirmation-demo-note">DEMO PREVIEW · NO APPOINTMENT MADE</span>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function App() {
  const reduceMotion = useReducedMotion();
  const footerRef = useRef(null);
  const footerVisible = useInView(footerRef, { amount: 0.12 });
  const ctaGroup = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12, delayChildren: 0.04 } },
  };
  const ctaItem = {
    hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.68, ease: easeOut } },
  };
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 280, damping: 28 }}>
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollProgress />
      {(() => {
        const bookingPage = window.location.pathname.replace(/\/+$/, "") === `${appBase}booking`.replace(/\/+$/, "");
        return <>
          <Header bookingPage={bookingPage} footerVisible={footerVisible} />
          <main id="main">
            {bookingPage ? <BookingPage /> : <>
              <Hero />
              <TrustBand />
              <Services />
              <SalonStory />
              <Bridal />
              <Visit />
              <motion.section
                className="final-cta section-wrap"
                aria-label="Book an appointment"
                variants={ctaGroup}
                initial={reduceMotion ? false : "hidden"}
                whileInView={reduceMotion ? undefined : "visible"}
                viewport={{ once: true, amount: 0.24, margin: "0px 0px -32px 0px" }}
              >
                <motion.p className="eyebrow" variants={ctaItem}>WHENEVER YOU’RE READY</motion.p>
                <StaggeredHeading as="h2" id="booking-title">Let’s make time<br /><em>for you.</em></StaggeredHeading>
                <motion.p variants={ctaItem}>Ask about availability, services or current pricing. Our team will help you figure out the next step.</motion.p>
                <motion.a className="button button-dark" variants={ctaItem} href={bookingPath()} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>Book now <span aria-hidden="true">↗</span></motion.a>
              </motion.section>
            </>}
          </main>
          <Footer footerRef={footerRef} />
        </>;
      })()}
    </MotionConfig>
  );
}

createRoot(document.getElementById("root")).render(<App />);
