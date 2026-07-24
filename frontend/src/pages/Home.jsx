import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  animate,
  useInView,
  useMotionValue,
  useSpring,
  useScroll,
} from "framer-motion";
import {
  FaFileUpload,
  FaCheckCircle,
  FaArrowRight,
  FaFileAlt,
  FaChartBar,
  FaBullseye,
  FaClipboardList,
  FaGraduationCap,
  FaBriefcase,
  FaLightbulb,
  FaQuoteLeft,
  FaStar,
  FaDownload,
  FaRedo,
  FaShareAlt,
  FaBars,
  FaTimes,
  FaTimesCircle,
  FaPlus,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

/* ----------------------------------------------------------------
   Shared style tokens — kept in one place so the page reads as one
   consistent system rather than one-off utility strings per section.
------------------------------------------------------------------- */
const wrap = "max-w-7xl mx-auto px-6 lg:px-8";
const card = "bg-white border border-[#E4E9EF] rounded-2xl";
const eyebrow =
  "inline-flex items-center gap-2 rounded-full border border-[#E4E9EF] bg-white px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#5B6B7C]";
const sectionTitle = "font-serif text-3xl md:text-4xl font-semibold text-[#0B1F33]";
const bodyText = "text-[#5B6B7C] leading-relaxed";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#10375C] px-7 py-3.5 font-semibold text-white shadow-[0_1px_2px_rgba(11,31,51,0.06)] transition-colors hover:bg-[#0C2C49] disabled:cursor-not-allowed disabled:opacity-60";
const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#10375C] px-7 py-3.5 font-semibold text-[#10375C] transition-colors hover:bg-[#10375C]/[0.05]";

/* Scroll-reveal variants — used across every grid so the choreography
   feels like one system: parent staggers, children rise + fade. */
const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, ease: "easeOut" },
};
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};
const heroContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
const heroItem = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

/* Counts up from 0 to `value` once it scrolls into view. Small detail,
   but it's the kind of thing that makes a stats strip feel alive
   instead of just typed-in numbers. */
function CountUp({ value, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [isInView, value]);

  return (
    <span ref={ref}>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, logout } = useAuth();

  /* Sticky nav grows a shadow once the page has scrolled — a small
     signal that the interface is aware of itself. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Reading-progress bar along the very top of the page. */
  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  /* Subtle tilt on the hero document preview, following the cursor. */
  const heroCardRef = useRef(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springRotateX = useSpring(rotateX, { stiffness: 150, damping: 20, mass: 0.5 });
  const springRotateY = useSpring(rotateY, { stiffness: 150, damping: 20, mass: 0.5 });

  const handleHeroMouseMove = (event) => {
    const rect = heroCardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * 10);
    rotateX.set(py * -10);
  };
  const handleHeroMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  useEffect(() => {
    if (location.state?.action === "upload") {
      const section = document.getElementById("upload");
      section?.scrollIntoView({ behavior: "smooth" });
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const handleUploadClick = () => {
    setMenuOpen(false);
    const section = document.getElementById("upload");
    section?.scrollIntoView({ behavior: "smooth" });
  };

  const analyzeResume = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: "/", action: "upload" } } });
      return;
    }

    if (!file) {
      alert("Please select a resume file.");
      return;
    }

    if (!jobDescription.trim()) {
      alert("Please paste the job description.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("job_description", jobDescription);

      const response = await api.post("/upload-resume", formData);
      setResult(response.data);
    } catch (error) {
      console.error(error);
      alert("Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async () => {
    if (!result?.report_id) {
      alert("No report is available for download yet.");
      return;
    }

    try {
      const response = await api.get(`/download-report/${result.report_id}`, {
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${(result.filename || "ats-report").replace(/\.pdf$/i, "")}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("PDF download failed. Please try again.");
    }
  };

  const handleFileDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    if (!dropped) return;
    if (dropped.type !== "application/pdf") {
      alert("Please drop a PDF file.");
      return;
    }
    setFile(dropped);
  };

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Upload", href: "#upload" },
    { label: "FAQ", href: "#faq" },
  ];

  const steps = [
    {
      n: "01",
      title: "Upload your resume",
      copy: "Add your resume as a PDF and paste in the job description you're targeting.",
    },
    {
      n: "02",
      title: "We analyze both",
      copy: "Your resume is scored for ATS compatibility and compared line by line against the role.",
    },
    {
      n: "03",
      title: "You get the fix list",
      copy: "See your score, missing skills, and specific suggestions — then download the full report.",
    },
  ];

  const features = [
    { icon: FaChartBar, title: "ATS Score", copy: "An instant compatibility score with a breakdown of what's holding it back." },
    { icon: FaBullseye, title: "JD Matching", copy: "Your resume compared directly against the job description you're applying to." },
    { icon: FaClipboardList, title: "Missing Skills", copy: "The skills the role asks for that your resume doesn't currently mention." },
    { icon: FaGraduationCap, title: "Education Parsing", copy: "Degrees, institutions and dates extracted and checked for consistency." },
    { icon: FaBriefcase, title: "Experience Extraction", copy: "Roles and achievements pulled out so gaps and highlights are easy to spot." },
    { icon: FaLightbulb, title: "AI Suggestions", copy: "Specific, actionable edits — not generic advice — for your resume and this role." },
  ];

  const testimonials = [
    {
      quote: "My score went from 62 to 91 after two rounds of edits. I started getting interview calls within two weeks.",
      name: "Rahul Sharma",
      role: "Software Engineer",
    },
    {
      quote: "The missing skills list made it obvious what to add. I tailored my resume for each role in minutes.",
      name: "Priya Patel",
      role: "Frontend Developer",
    },
    {
      quote: "Clean, fast, and the suggestions were specific enough to act on immediately.",
      name: "Aman Verma",
      role: "Python Developer",
    },
  ];

  const faqs = [
    { q: "Is my resume secure?", a: "Yes. Your resume is processed securely and is not permanently stored." },
    { q: "Which file format is supported?", a: "Currently, PDF resumes are supported, up to 5MB." },
    { q: "How accurate is the ATS score?", a: "The score is based on common ATS parsing rules and resume best practices." },
  ];

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0B1F33] antialiased">
      {/* Reading-progress indicator */}
      <motion.div
        className="fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#10375C] to-[#0E8A63]"
        style={{ scaleX: progressScaleX }}
      />

      {/* ================= NAVBAR ================= */}
      <header
        className={`sticky top-0 z-50 border-b bg-[#F7F9FC]/90 backdrop-blur-md transition-shadow duration-300 ${
          scrolled ? "border-[#E4E9EF] shadow-[0_8px_24px_-16px_rgba(11,31,51,0.25)]" : "border-transparent"
        }`}
      >
        <div className={`${wrap} flex h-20 items-center justify-between`}>
          <div className="flex items-center gap-2.5 select-none">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10375C] text-white">
              <FaFileAlt className="text-sm" />
            </span>
            <span className="font-serif text-2xl font-semibold tracking-tight">
              ATS<span className="text-[#0E8A63]">Pro</span>
            </span>
          </div>

          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative text-sm font-medium text-[#475569] transition-colors hover:text-[#0B1F33] after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-[#10375C] after:transition-all after:duration-300 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Are you sure you want to logout?")) {
                    logout();
                    navigate("/");
                  }
                }}
                className="text-sm font-semibold text-[#475569] transition-colors hover:text-[#0B1F33]"
              >
                Logout
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="text-sm font-semibold text-[#475569] transition-colors hover:text-[#0B1F33]"
              >
                Login
              </button>
            )}
            <motion.button
              type="button"
              onClick={handleUploadClick}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={btnPrimary}
            >
              Analyze Resume
              <FaArrowRight className="text-xs" />
            </motion.button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E9EF] text-[#0B1F33] lg:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden border-t border-[#E4E9EF] bg-white lg:hidden"
            >
              <div className="flex flex-col gap-4 px-6 py-6">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-medium text-[#475569]"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="mt-2 flex flex-col gap-3 border-t border-[#E4E9EF] pt-4">
                  {isAuthenticated ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Are you sure you want to logout?")) {
                          logout();
                          navigate("/");
                        }
                      }}
                      className="text-left text-sm font-semibold text-[#475569]"
                    >
                      Logout
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/login");
                      }}
                      className="text-left text-sm font-semibold text-[#475569]"
                    >
                      Login
                    </button>
                  )}
                  <button type="button" onClick={handleUploadClick} className={btnPrimary}>
                    Analyze Resume
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden">
        {/* Ambient texture — restrained, not a neon glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(11,31,51,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,55,92,0.05), transparent)",
            backgroundSize: "28px 28px, auto",
          }}
        />

        <div className={`${wrap} grid items-center gap-16 py-20 lg:grid-cols-2 lg:py-28`}>
          <motion.div variants={heroContainer} initial="hidden" animate="show">
            <motion.span variants={heroItem} className={eyebrow}>
              <FaCheckCircle className="text-[#0E8A63]" />
              Resume Intelligence
            </motion.span>

            <motion.h1
              variants={heroItem}
              className="mt-7 font-serif text-4xl font-semibold leading-[1.1] text-[#0B1F33] sm:text-5xl lg:text-6xl"
            >
              Your resume, read the way a hiring system reads it.
            </motion.h1>

            <motion.p variants={heroItem} className={`mt-6 max-w-xl text-lg ${bodyText}`}>
              Upload your resume and the job description you're applying to. In under a minute you'll get an
              ATS score, a skills gap breakdown, and specific edits to make before you submit.
            </motion.p>

            <motion.div variants={heroItem} className="mt-9 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                onClick={handleUploadClick}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={btnPrimary}
              >
                <FaFileUpload className="text-sm" />
                Analyze your resume
              </motion.button>
              <motion.a
                href="#how-it-works"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={btnSecondary}
              >
                See how it works
              </motion.a>
            </motion.div>

            <motion.div
              variants={heroItem}
              className="mt-10 flex items-center gap-6 border-t border-[#E4E9EF] pt-6 font-mono text-xs text-[#5B6B7C]"
            >
              <span>NO SIGN-UP TO PREVIEW</span>
              <span className="h-1 w-1 rounded-full bg-[#CBD5E1]" />
              <span>PDF, UNDER 5MB</span>
            </motion.div>
          </motion.div>

          {/* Signature visual — a resume being parsed, extracted fields called out */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            className="relative"
            style={{ perspective: 1200 }}
          >
            <div className="absolute -right-6 -top-6 -z-10 h-28 w-28 rounded-full bg-[#0E8A63]/10 blur-2xl" />
            <div className="absolute -bottom-6 -left-6 -z-10 h-28 w-28 rounded-full bg-[#10375C]/10 blur-2xl" />

            <motion.div
              ref={heroCardRef}
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
              style={{ rotateX: springRotateX, rotateY: springRotateY, transformStyle: "preserve-3d" }}
              className={`${card} relative overflow-hidden p-7 shadow-[0_1px_2px_rgba(11,31,51,0.04)] transition-shadow duration-300 hover:shadow-[0_30px_60px_-30px_rgba(11,31,51,0.3)]`}
            >
              <div className="flex items-center justify-between border-b border-[#E4E9EF] pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F7F9FC] text-[#10375C]">
                    <FaFileAlt />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#0B1F33]">resume_final.pdf</p>
                    <p className="font-mono text-[11px] text-[#5B6B7C]">Parsed in 4.2s</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#0E8A63]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#0E8A63]">
                  COMPLETE
                </span>
              </div>

              {/* Skeleton resume lines with a scan sweep */}
              <div className="relative mt-6 space-y-3 overflow-hidden">
                <motion.div
                  initial={{ y: "-10%" }}
                  animate={{ y: "310%" }}
                  transition={{ duration: 1.8, ease: "easeInOut", delay: 0.5 }}
                  className="pointer-events-none absolute left-0 right-0 h-8 bg-gradient-to-b from-transparent via-[#0E8A63]/10 to-transparent"
                />
                <div className="h-3.5 w-2/5 rounded-full bg-[#0B1F33]/80" />
                <div className="h-2.5 w-4/5 rounded-full bg-[#E4E9EF]" />
                <div className="h-2.5 w-3/5 rounded-full bg-[#E4E9EF]" />
                <div className="h-2.5 w-full rounded-full bg-[#E4E9EF]" />
                <div className="h-2.5 w-5/6 rounded-full bg-[#E4E9EF]" />
                <div className="h-2.5 w-2/3 rounded-full bg-[#E4E9EF]" />
              </div>

              {/* Extracted fields */}
              <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#E4E9EF] pt-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#5B6B7C]">ATS Score</p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#0B1F33]">92</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#5B6B7C]">JD Match</p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#0E8A63]">88%</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#5B6B7C]">Skills</p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#0B1F33]">18</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ================= STATS STRIP ================= */}
      <motion.section id="stats" {...fadeUp} className="border-y border-[#E4E9EF] bg-white">
        <div className={`${wrap} grid grid-cols-2 divide-x divide-[#E4E9EF] py-10 lg:grid-cols-4`}>
          {[
            { value: 50000, prefix: "", suffix: "+", label: "Resumes analyzed" },
            { value: 24, prefix: "+", suffix: " pts", label: "Avg. score improvement" },
            { value: 1200, prefix: "", suffix: "+", label: "Skills tracked" },
            { value: 60, prefix: "< ", suffix: "s", label: "Time to results" },
          ].map((stat) => (
            <div key={stat.label} className="px-6 text-center first:pl-0 last:pr-0">
              <p className="font-serif text-3xl font-semibold text-[#0B1F33]">
                <CountUp value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              </p>
              <p className="mt-2 text-sm text-[#5B6B7C]">{stat.label}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className={`${wrap} py-24`}>
        <motion.div {...fadeUp} className="max-w-2xl">
          <span className={eyebrow}>Process</span>
          <h2 className={`mt-5 ${sectionTitle}`}>Three steps, one clear picture</h2>
          <p className={`mt-4 ${bodyText}`}>
            No dashboards to configure and nothing to install. Upload, wait a few seconds, and act on what
            you find.
          </p>
        </motion.div>

        <div className="relative mt-16">
          <div
            className="pointer-events-none absolute top-6 hidden h-px bg-[#E4E9EF] md:block"
            style={{ left: "16.6667%", right: "16.6667%" }}
          />
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="grid gap-10 md:grid-cols-3"
          >
            {steps.map((step) => (
              <motion.div key={step.n} variants={staggerItem} className="text-center">
                <span className="relative z-10 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#10375C] font-mono text-sm font-semibold text-white">
                  {step.n}
                </span>
                <h3 className="mt-6 font-serif text-xl font-semibold text-[#0B1F33]">{step.title}</h3>
                <p className={`mx-auto mt-3 max-w-xs text-sm ${bodyText}`}>{step.copy}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section id="features" className={`${wrap} py-24`}>
        <motion.div {...fadeUp} className="max-w-2xl">
          <span className={eyebrow}>Why ATSPro</span>
          <h2 className={`mt-5 ${sectionTitle}`}>Everything you need before you submit</h2>
          <p className={`mt-4 ${bodyText}`}>
            Built around the checks recruiters and applicant tracking systems actually run.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={staggerItem}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className={`${card} p-8 transition-shadow duration-300 hover:border-[#10375C]/30 hover:shadow-[0_24px_48px_-28px_rgba(11,31,51,0.2)]`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#10375C]/5 text-[#10375C] transition-transform duration-300 group-hover:scale-110">
                <feature.icon className="text-lg" />
              </span>
              <h3 className="mt-5 font-serif text-lg font-semibold text-[#0B1F33]">{feature.title}</h3>
              <p className={`mt-2.5 text-sm ${bodyText}`}>{feature.copy}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ================= UPLOAD SECTION ================= */}
      <section id="upload" className={`${wrap} py-24`}>
        <motion.div {...fadeUp} className="max-w-2xl">
          <span className={eyebrow}>Resume Analysis</span>
          <h2 className={`mt-5 ${sectionTitle}`}>Upload your resume</h2>
          <p className={`mt-4 ${bodyText}`}>
            PDF only, up to 5MB. Paste the full job description for the most accurate match.
          </p>
        </motion.div>

        <motion.div {...fadeUp} className={`${card} mt-10 p-8 lg:p-12`}>
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-[#0B1F33]">Resume file</p>
              <label
                htmlFor="resume"
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleFileDrop}
                className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors duration-200 ${
                  isDragging ? "border-[#10375C] bg-[#10375C]/5" : "border-[#CBD5E1] bg-[#F7F9FC] hover:border-[#10375C]"
                }`}
              >
                <motion.span
                  animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-[#10375C]/10 text-[#10375C]"
                >
                  <FaFileUpload />
                </motion.span>
                <p className="mt-4 text-sm font-semibold text-[#0B1F33]">
                  {isDragging ? "Drop it here" : "Click to choose a file"}
                </p>
                <p className="mt-1 text-xs text-[#5B6B7C]">or drag and drop your PDF here</p>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                  id="resume"
                />
              </label>

              <AnimatePresence>
                {file && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mt-4 flex items-center gap-2 overflow-hidden rounded-lg bg-[#0E8A63]/10 px-4 py-3 text-sm"
                  >
                    <FaCheckCircle className="text-[#0E8A63]" />
                    <span className="text-[#0B1F33]">{file.name}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div>
              <label htmlFor="jd" className="text-sm font-semibold text-[#0B1F33]">
                Job description
              </label>
              <textarea
                id="jd"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                rows={9}
                className="mt-3 w-full resize-none rounded-xl border border-[#E4E9EF] bg-[#F7F9FC] p-4 text-sm text-[#0B1F33] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#10375C]"
              />
            </div>
          </div>

          <motion.button
            type="button"
            onClick={analyzeResume}
            disabled={loading}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            className={`${btnPrimary} mt-8 w-full sm:w-auto`}
          >
            {loading ? "Analyzing resume..." : "Analyze resume"}
            {!loading && <FaArrowRight className="text-xs" />}
          </motion.button>
        </motion.div>
      </section>

      {/* ================= RESULTS ================= */}
      <AnimatePresence>
        {result && (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className={`${wrap} py-24`}
          >
            <div className="max-w-2xl">
              <span className={eyebrow}>
                <FaCheckCircle className="text-[#0E8A63]" />
                Analysis complete
              </span>
              <h2 className={`mt-5 ${sectionTitle}`}>Your resume report</h2>
              <p className={`mt-4 ${bodyText}`}>Here's exactly where your resume stands and what to fix next.</p>
            </div>

            {/* Score cards */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="mt-10 grid gap-6 lg:grid-cols-3"
            >
              <motion.div variants={staggerItem} whileHover={{ y: -4 }} className="rounded-2xl bg-[#10375C] p-8 text-white">
                <p className="font-mono text-xs uppercase tracking-wider text-white/70">ATS Score</p>
                <p className="mt-4 font-serif text-5xl font-semibold">{result.ats_score}</p>
                <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/20">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.ats_score}%` }}
                    transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
                    className="h-full rounded-full bg-white"
                  />
                </div>
              </motion.div>

              <motion.div variants={staggerItem} whileHover={{ y: -4 }} className="rounded-2xl bg-[#0E8A63] p-8 text-white">
                <p className="font-mono text-xs uppercase tracking-wider text-white/70">JD Match</p>
                <p className="mt-4 font-serif text-5xl font-semibold">{result.jd_match?.match_percentage || 0}%</p>
                <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/20">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.jd_match?.match_percentage || 0}%` }}
                    transition={{ duration: 0.9, ease: "easeOut", delay: 0.25 }}
                    className="h-full rounded-full bg-white"
                  />
                </div>
              </motion.div>

              <motion.div variants={staggerItem} whileHover={{ y: -4 }} className={`${card} p-8`}>
                <p className="font-mono text-xs uppercase tracking-wider text-[#5B6B7C]">Skills found</p>
                <p className="mt-4 font-serif text-5xl font-semibold text-[#0B1F33]">{result.skills?.length || 0}</p>
                <p className="mt-6 text-sm text-[#5B6B7C]">Detected across the full document.</p>
              </motion.div>
            </motion.div>

            {/* Details */}
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className={`${card} p-8`}>
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#0B1F33]">
                  <FaCheckCircle className="text-[#0E8A63]" />
                  Skills detected
                </h3>
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                  className="mt-6 flex flex-wrap gap-2.5"
                >
                  {result.skills?.map((skill, index) => (
                    <motion.span
                      key={index}
                      variants={staggerItem}
                      whileHover={{ scale: 1.06 }}
                      className="rounded-full bg-[#0E8A63]/10 px-4 py-2 text-sm font-medium text-[#0E8A63]"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </motion.div>
              </div>

              <div className={`${card} p-8`}>
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#0B1F33]">
                  <FaTimesCircle className="text-red-500" />
                  Missing skills
                </h3>
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                  className="mt-6 flex flex-wrap gap-2.5"
                >
                  {result.missing_skills?.map((skill, index) => (
                    <motion.span
                      key={index}
                      variants={staggerItem}
                      whileHover={{ scale: 1.06 }}
                      className="rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-600"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </motion.div>
              </div>

              <div className={`${card} p-8`}>
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#0B1F33]">
                  <FaGraduationCap className="text-[#10375C]" />
                  Education
                </h3>
                <div className="mt-6 space-y-3">
                  {result.education?.map((item, index) => (
                    <div key={index} className="rounded-lg bg-[#F7F9FC] px-4 py-3 text-sm text-[#0B1F33]">
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${card} p-8`}>
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#0B1F33]">
                  <FaBriefcase className="text-[#10375C]" />
                  Experience
                </h3>
                <div className="mt-6 space-y-3">
                  {result.experience?.map((item, index) => (
                    <div key={index} className="rounded-lg bg-[#F7F9FC] px-4 py-3 text-sm text-[#0B1F33]">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Insights */}
            <div className={`${card} mt-8 p-8 lg:p-10`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#0B1F33]">Resume insights</h3>
                  <p className={`mt-2 text-sm ${bodyText}`}>Personalized recommendations based on your resume.</p>
                </div>
                <span className="rounded-full bg-[#0E8A63]/10 px-4 py-1.5 font-mono text-xs font-semibold text-[#0E8A63]">
                  AI GENERATED
                </span>
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <div className="rounded-xl bg-[#F7F9FC] p-6">
                  <h4 className="text-sm font-semibold text-[#0E8A63]">Strengths</h4>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                    <li>Strong technical skillset</li>
                    <li>Well-structured resume</li>
                    <li>Good ATS compatibility</li>
                    <li>Relevant experience</li>
                  </ul>
                </div>
                <div className="rounded-xl bg-[#F7F9FC] p-6">
                  <h4 className="text-sm font-semibold text-[#B45309]">Suggestions</h4>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                    {result?.suggestions?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <motion.button
                type="button"
                onClick={handleUploadClick}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={btnSecondary}
              >
                <FaRedo className="text-xs" />
                Analyze again
              </motion.button>
              <motion.button
                type="button"
                onClick={downloadReport}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={btnPrimary}
              >
                <FaDownload className="text-xs" />
                Download report
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: "My ATS Resume Report", text: "Check out my resume analysis." });
                  } else {
                    alert("Sharing isn't supported in this browser yet.");
                  }
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4E9EF] px-7 py-3.5 font-semibold text-[#0B1F33] transition-colors hover:bg-white"
              >
                <FaShareAlt className="text-xs" />
                Share report
              </motion.button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ================= TESTIMONIALS ================= */}
      <section id="testimonials" className={`${wrap} py-24`}>
        <motion.div {...fadeUp} className="max-w-2xl">
          <span className={eyebrow}>Testimonials</span>
          <h2 className={`mt-5 ${sectionTitle}`}>What job seekers say</h2>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-14 grid gap-6 md:grid-cols-3"
        >
          {testimonials.map((t) => (
            <motion.div
              key={t.name}
              variants={staggerItem}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className={`${card} p-8 transition-shadow duration-300 hover:shadow-[0_24px_48px_-28px_rgba(11,31,51,0.2)]`}
            >
              <FaQuoteLeft className="text-2xl text-[#E4E9EF]" />
              <div className="mt-5 flex gap-1 text-[#F59E0B]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FaStar key={i} className="text-sm" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#475569]">{t.quote}</p>
              <div className="mt-6 border-t border-[#E4E9EF] pt-4">
                <p className="text-sm font-semibold text-[#0B1F33]">{t.name}</p>
                <p className="text-xs text-[#5B6B7C]">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ================= FAQ ================= */}
      <section id="faq" className={`${wrap} max-w-4xl py-24`}>
        <motion.div {...fadeUp} className="max-w-2xl">
          <span className={eyebrow}>FAQ</span>
          <h2 className={`mt-5 ${sectionTitle}`}>Frequently asked questions</h2>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="mt-10 space-y-4"
        >
          {faqs.map((item, index) => {
            const isOpen = openFaq === index;
            return (
              <motion.div key={item.q} variants={staggerItem} className={`${card} overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 p-6 text-left"
                  aria-expanded={isOpen}
                >
                  <h3 className="font-semibold text-[#0B1F33]">{item.q}</h3>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#10375C]/5 text-[#10375C]"
                  >
                    <FaPlus className="text-xs" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-6 text-sm text-[#5B6B7C]">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* ================= CTA ================= */}
      <motion.section {...fadeUp} className={`${wrap} pb-24`}>
        <div className="relative overflow-hidden rounded-3xl bg-[#10375C] px-10 py-16 text-center text-white lg:px-20">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: "radial-gradient(circle, #FFFFFF 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <h2 className="relative font-serif text-3xl font-semibold sm:text-4xl">Ready to see your score?</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/70">
            Upload your resume and a job description — your report is ready in under a minute.
          </p>
          <motion.button
            type="button"
            onClick={handleUploadClick}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 font-semibold text-[#10375C]"
          >
            Analyze your resume
            <FaArrowRight className="text-xs" />
          </motion.button>
        </div>
      </motion.section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-[#E4E9EF] bg-white">
        <div className={`${wrap} flex flex-col items-center justify-between gap-6 py-10 md:flex-row`}>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10375C] text-white">
              <FaFileAlt className="text-xs" />
            </span>
            <div>
              <p className="font-serif text-lg font-semibold text-[#0B1F33]">
                ATS<span className="text-[#0E8A63]">Pro</span>
              </p>
              <p className="text-xs text-[#5B6B7C]">Resume intelligence for job seekers</p>
            </div>
          </div>
          <p className="text-xs text-[#5B6B7C]">© 2026 ATSPro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;