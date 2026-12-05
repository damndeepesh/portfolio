export interface ProjectItem {
  slug: string;
  index: string;
  title: string;
  category: string;
  tag: string;
  confidence: string;
  summary: string;
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
  year: string;
  role: string;
  problem: string;
  approach: string;
  architecture: string[];
  outcome: string;
  diagramType: "agent" | "vision" | "retrieval" | "document";
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  summary: string;
  url?: string;
  urlLabel?: string;
}

export interface CapabilityGroup {
  id: string;
  title: string;
  focus: string;
  items: string[];
}

export const siteIdentity = {
  name: "Deepesh Gupta",
  shortName: "DG",
  handle: "damndeepesh",
  role: "Associate AI Engineer",
  company: "Magure",
  location: "Raipur, India",
  workMode: "Remote",
  availability: "Open to AI engineering, agent systems & applied ML roles",
  email: "hello@deepeshgupta.dev",
  url: "https://deepeshgupta.dev",
  heroLead:
    "Associate AI Engineer at Magure building MagOneAI, an enterprise agentic AI orchestration platform, alongside open-source developer tools.",
  heroNote:
    "Shipping sovereign MCP connectors and governed multi-agent workflows for MagOneAI, alongside Recalla and Vantage.",
  aboutHeading:
    "Turning model capabilities into reliable, observable software systems.",
  aboutBody:
    "At Magure, I engineer MCP connector infrastructure and governed workflows for MagOneAI. In open source, I build Recalla (local-first Rust agent memory) and Vantage (post-quantum cryptographic inventory for code and TLS endpoints).",
  contactHeading:
    "Available for AI engineering roles, agent infrastructure, and applied systems builds.",
  contactBody:
    "Working on agent orchestration, MCP connectors, memory engines, or security tooling? Reach out directly.",
  links: {
    magoneai: "https://www.magureinc.com/magoneai",
    github: "https://www.github.com/damndeepesh",
    linkedin: "https://www.linkedin.com/in/damndeepesh",
    kaggle: "https://www.kaggle.com/damndeepesh",
    x: "https://x.com/damndeepesh",
    resume: "/resume",
  },
} as const;

export const proofMetrics = [
  {
    value: "-40%",
    label: "Manual localization effort",
    context: "Automated file pipelines at Andovar",
  },
  {
    value: "8.75",
    label: "B.Tech CSE (AI & ML) CGPA",
    context: "179 credits, KK Modi University",
  },
  {
    value: "10k+",
    label: "Research papers indexed",
    context: "Semantic retrieval in ResearchDigest",
  },
] as const;

export const experiences: ExperienceItem[] = [
  {
    role: "Associate AI Engineer",
    company: "Magure",
    period: "Jun 2026 to Present",
    location: "Remote / India",
    url: "https://www.magureinc.com/magoneai",
    urlLabel: "MagOneAI ↗",
    summary:
      "Engineering enterprise MCP connector infrastructure, durable execution integrations, and governed multi-agent workflows for MagOneAI.",
  },
  {
    role: "AI Research Intern",
    company: "Magure",
    period: "Feb 2026 to Jun 2026",
    location: "Remote / India",
    summary:
      "Prototyped multi-agent workflows, MCP tool connectors, and retrieval pipelines advancing MagOneAI into production software.",
  },
  {
    role: "Localization Engineering Intern",
    company: "Andovar",
    period: "Jul 2024 to May 2025",
    location: "India",
    summary:
      "Automated file processing across JSON, XML, TMX, PPTX, and DOCX formats, reducing manual engineering effort by 40% while improving delivery consistency.",
  },
];

export const projects: ProjectItem[] = [
  {
    slug: "recalla",
    index: "01",
    title: "Recalla",
    category: "Local-first agent memory engine",
    tag: "RUST + MCP + HARNESSES",
    confidence: "0.99",
    summary:
      "Local-first Rust memory engine for coding agents with code-anchored provenance, pack ranking, review UI, and hooks for Claude Code, Codex, and OpenCode.",
    stack: ["Rust", "TypeScript", "MCP", "SQLite", "Agent Hooks"],
    githubUrl: "https://github.com/damndeepesh/recalla",
    liveUrl: "/recalla",
    year: "2026",
    role: "Creator & Systems Engineer",
    problem:
      "Coding agents repeatedly lose architectural decisions, user preferences, and repository context across sessions, or surface stale unverified notes.",
    approach:
      "Engineered a local-first Rust CLI and daemon with SessionStart/PreToolUse recall hooks, anchor verification against real files, contradiction superseding, explainable pack ranking, and a built-in triage dashboard.",
    architecture: [
      "Rust core engine & SQLite provenance store",
      "Code-anchored memory verifier & contradiction superseding",
      "Explainable context pack ranker (recalla pack --explain)",
      "Multi-harness adapters for Claude Code, Codex & OpenCode",
    ],
    outcome:
      "Ships cross-platform binaries (macOS, Linux, Windows) with verifiable, low-latency agent memory and zero cloud lock-in.",
    diagramType: "retrieval",
  },
  {
    slug: "vantage",
    index: "02",
    title: "Vantage",
    category: "Post-quantum cryptography scanner",
    tag: "RUST + PYTHON + CBOM",
    confidence: "0.97",
    summary:
      "Inventories quantum-vulnerable cryptography across source code and live TLS endpoints, emitting CycloneDX CBOMs, SARIF reports, CI gates, and MCP tools.",
    stack: ["Rust", "Python", "CycloneDX CBOM", "SARIF", "MCP"],
    githubUrl: "https://github.com/damndeepesh/vantage",
    liveUrl: "/vantage",
    year: "2026",
    role: "Creator & Security Tooling Engineer",
    problem:
      "Engineering teams lack automated visibility into deprecated and quantum-vulnerable cryptographic primitives hidden across repositories and live endpoints.",
    approach:
      "Built a unified Rust scanner (`vantage-crypto`) and endpoint probe paired with Python policy engines, CI/CD GitHub Action gates, and an MCP server for agent-assisted remediation.",
    architecture: [
      "AST & pattern scanner for source cryptography",
      "Live TLS/endpoint cryptographic probe",
      "CycloneDX CBOM & SARIF 2.1.0 report generator",
      "Policy gate CLI, GitHub Action & MCP connector",
    ],
    outcome:
      "Published `vantage-crypto` to crates.io alongside CI/CD policy enforcement and comprehensive security documentation.",
    diagramType: "document",
  },
  {
    slug: "computeruse",
    index: "03",
    title: "ComputerUse",
    category: "Local desktop workflow assistant",
    tag: "PYTHON + GUI AGENTS",
    confidence: "0.95",
    summary:
      "An AI-powered desktop assistant that observes screen workflows, reasons over UI state, and automates repetitive multi-step tasks locally on the machine.",
    stack: ["Python", "Vision-Language Models", "LLM Planning", "GUI Automation"],
    githubUrl: "https://github.com/damndeepesh/ComputerUse",
    year: "2025",
    role: "Creator & AI Engineer",
    problem:
      "Standard chat assistants stop at text output and cannot observe live desktop interfaces or execute multi-application GUI workflows.",
    approach:
      "Built a local perception-action loop that captures viewport frames, grounds UI elements, plans grounded next steps with LLMs, and executes deterministic OS actions.",
    architecture: [
      "Screen capture & UI state grounding",
      "LLM action planner with step memory",
      "Coordinate & keyboard/mouse executor",
      "Post-action verification loop",
    ],
    outcome:
      "Automated repetitive local desktop workflows with inspectable step traces and human-readable reasoning.",
    diagramType: "agent",
  },
  {
    slug: "voiceagent",
    index: "04",
    title: "VoiceAgent",
    category: "Conversational real-time voice system",
    tag: "PYTHON + AUDIO + LLM",
    confidence: "0.93",
    summary:
      "A low-latency Python voice agent pipeline integrating streaming speech recognition, LLM reasoning, and natural speech synthesis for real-time interaction.",
    stack: ["Python", "Streaming STT/TTS", "LLM Orchestration", "Tool Calling"],
    githubUrl: "https://github.com/damndeepesh/VoiceAgent",
    year: "2025",
    role: "AI Systems Builder",
    problem:
      "Turn-based request/response pipelines introduce awkward latency pauses that break conversational flow in voice interfaces.",
    approach:
      "Structured an asynchronous streaming audio and inference pipeline minimizing time-to-first-audio while keeping tool invocation responsive.",
    architecture: [
      "Real-time voice activity & speech transcription",
      "Streaming LLM reasoning & function calling",
      "Low-latency text-to-speech playback loop",
      "Session context & interruption handling",
    ],
    outcome:
      "Delivered responsive real-time voice conversations backed by modular Python orchestration.",
    diagramType: "agent",
  },
  {
    slug: "researchdigest",
    index: "05",
    title: "ResearchDigest",
    category: "Semantic paper search & synthesis",
    tag: "10K+ PAPERS · RAG",
    confidence: "0.92",
    summary:
      "Natural-language search and automated insight extraction across 10k+ research papers using dense embeddings, semantic ranking, and full-stack web tooling.",
    stack: ["Python", "Hugging Face", "Semantic Search", "Vector Retrieval"],
    githubUrl: "https://github.com/damndeepesh/ResearchDigest",
    year: "2025",
    role: "ML & Full-Stack Builder",
    problem:
      "Keyword search across large academic corpora misses conceptual overlap and forces researchers to skim dozens of PDFs manually.",
    approach:
      "Indexed 10k+ papers into dense semantic embeddings with Hugging Face models, pairing vector similarity search with structured synthesis prompts.",
    architecture: [
      "Paper ingestion & metadata normalization",
      "Dense embedding generation via Hugging Face",
      "Semantic vector search & passage ranking",
      "Structured methodology & takeaway synthesis",
    ],
    outcome:
      "Enabled natural-language exploration over 10k+ research papers with grounded source citations.",
    diagramType: "retrieval",
  },
];

export const capabilityGroups: CapabilityGroup[] = [
  {
    id: "agentic",
    title: "Agentic Systems & MCP",
    focus: "Protocols, memory & harnesses",
    items: [
      "MCP",
      "Agent memory",
      "LangGraph",
      "Multi-agent orchestration",
      "Claude / OpenCode hooks",
      "GUI agents",
      "Voice pipelines",
      "Agent evals",
    ],
  },
  {
    id: "llm",
    title: "LLM, RAG & Fine-Tuning",
    focus: "Retrieval, grounding & adaptation",
    items: [
      "RAG architectures",
      "LoRA fine-tuning",
      "Structured outputs",
      "LangChain",
      "LlamaIndex",
      "Hugging Face",
      "FAISS",
      "Pinecone & Chroma",
    ],
  },
  {
    id: "systems",
    title: "Systems, Security & Vision",
    focus: "Rust tooling, scanning & perception",
    items: [
      "Rust & Cargo",
      "CycloneDX CBOM",
      "SARIF 2.1.0",
      "TLS & AST probing",
      "Cross-platform CLIs",
      "YOLOv8 & OpenCV",
      "Vision-language models",
    ],
  },
  {
    id: "backend",
    title: "Backend, Cloud & Data",
    focus: "Production APIs, containers & ML",
    items: [
      "Python",
      "TypeScript",
      "FastAPI",
      "Next.js",
      "SQL & SQLite",
      "Docker & Kubernetes",
      "GCP & Vertex AI",
      "PyTorch & TensorFlow",
      "MLflow",
    ],
  },
];
