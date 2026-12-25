/**
 * Centralized Personal & Portfolio Configuration
 * ---------------------------------------------------------
 * Edit this file to update default public details before
 * connecting Supabase. Once Supabase is configured, updates
 * saved in /admin override these defaults dynamically.
 *
 * IMPORTANT: No invented emails, social links, grades,
 * achievements, graduation dates, or fake projects live here.
 */

export const siteConfig = {
  brandLogo: "SK",
  siteName: "SUBINESH K. — ENGINEERING THE FUTURE",
  name: "Subinesh K.",
  headline: "ENGINEERING THE FUTURE.",
  subheadline: "ECE ENGINEER | IIT MADRAS BS DATA SCIENCE STUDENT",
  heroIntro:
    "Exploring the intersection of Artificial Intelligence, Software Engineering, Embedded Systems, IoT and Bioinformatics to build technologies that solve real-world problems.",
  aboutHeading: "BEYOND THE CODE.",
  aboutParagraphs: [
    "I am Subinesh K, pursuing BE in Electronics and Communication Engineering alongside the BS in Data Science and Applications at IIT Madras.",
    "My interests span software development, machine learning, embedded electronics, IoT, robotics and bioinformatics.",
    "I enjoy exploring emerging technologies, building practical solutions and combining hardware with intelligent software.",
  ],
  philosophy: "Think beyond boundaries. Build beyond possibilities.",
  interestsHeading: "THE FUTURE I WANT TO EXPLORE.",
  contactHeading: "HAVE AN IDEA? LET'S BUILD IT.",
  contactDescription:
    "Open to connecting with developers, engineers, researchers, students and innovators who want to create meaningful technology.",
  footerTagline:
    "I am Subinesh K. I explore technology, connect different engineering domains and build solutions for the future.",

  // Contact & editable links (leave blank until provided by you)
  phone: "+91 7708210548",
  email: "",
  githubUrl: "",
  linkedinUrl: "",
  instagramUrl: "",
  otherLinks: [] as Array<{ label: string; url: string }>,

  // Real uploaded portrait copied unmodified into /public/images/
  profileImage: "/images/subinesh-portrait.jpg",

  // Optional custom Tripo 3D .glb model path (e.g. "/models/hero-core.glb")
  heroModelGlbUrl: process.env.NEXT_PUBLIC_HERO_GLB_URL || "",

  // Theme colors
  theme: {
    deepBlack: "#050505",
    darkCharcoal: "#101014",
    electricBlue: "#2563FF",
    neonCyan: "#00D9FF",
    white: "#FFFFFF",
    mutedGrey: "#A0A0A0",
  },

  // Default section visibility (overridden by site_settings in Supabase)
  sectionVisibility: {
    hero: true,
    about: true,
    skills: true,
    projects: true,
    education: true,
    interests: true,
    journey: true,
    contact: true,
  },

  // Academic interests shown alongside the education timeline
  academicInterests: [
    "Electronics",
    "Communication Systems",
    "Programming",
    "Mathematics",
    "Data Science",
    "Machine Learning",
    "Intelligent Systems",
  ],
} as const;

export const PROJECT_CATEGORIES = [
  "Artificial Intelligence",
  "Machine Learning",
  "Full Stack Development",
  "IoT",
  "Embedded Systems",
  "Robotics",
  "Bioinformatics",
  "Other",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const PROJECT_STATUSES = [
  "Planning",
  "In Progress",
  "Completed",
  "Archived",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const SKILL_CATEGORIES = [
  "Software Development",
  "Artificial Intelligence and Data Science",
  "Hardware and Electronics",
  "Emerging Technologies",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const DEFAULT_SKILLS = [
  // A. Software Development
  {
    id: "default-skill-1",
    name: "Full Stack Development",
    category: "Software Development",
    description: "End-to-end web application architecture connecting interfaces, APIs, and persistent data layers.",
    display_order: 1,
    is_visible: true,
  },
  {
    id: "default-skill-2",
    name: "MERN Stack",
    category: "Software Development",
    description: "Building interactive web systems with MongoDB, Express, React, and Node.js.",
    display_order: 2,
    is_visible: true,
  },
  {
    id: "default-skill-3",
    name: "React",
    category: "Software Development",
    description: "Component-driven UI engineering with modern hooks, state management, and smooth interactions.",
    display_order: 3,
    is_visible: true,
  },
  {
    id: "default-skill-4",
    name: "JavaScript",
    category: "Software Development",
    description: "Core language powering dynamic frontends, async APIs, and full-stack tooling.",
    display_order: 4,
    is_visible: true,
  },
  {
    id: "default-skill-5",
    name: "HTML",
    category: "Software Development",
    description: "Semantic, accessible markup structured for modern web applications.",
    display_order: 5,
    is_visible: true,
  },
  {
    id: "default-skill-6",
    name: "CSS",
    category: "Software Development",
    description: "Responsive layouts, visual hierarchy, animations, and precision dark-mode styling.",
    display_order: 6,
    is_visible: true,
  },
  {
    id: "default-skill-7",
    name: "Backend Development",
    category: "Software Development",
    description: "REST APIs, authentication, server validation, and scalable application logic.",
    display_order: 7,
    is_visible: true,
  },
  {
    id: "default-skill-8",
    name: "Database Management",
    category: "Software Development",
    description: "Relational and document schema design, querying, indexing, and access control.",
    display_order: 8,
    is_visible: true,
  },
  // B. Artificial Intelligence and Data Science
  {
    id: "default-skill-9",
    name: "Python",
    category: "Artificial Intelligence and Data Science",
    description: "Primary language for data analysis, automation, machine learning, and scientific computing.",
    display_order: 9,
    is_visible: true,
  },
  {
    id: "default-skill-10",
    name: "Machine Learning",
    category: "Artificial Intelligence and Data Science",
    description: "Exploring supervised and unsupervised algorithms to extract patterns from real-world data.",
    display_order: 10,
    is_visible: true,
  },
  {
    id: "default-skill-11",
    name: "ML Engineering",
    category: "Artificial Intelligence and Data Science",
    description: "Bridging experimentation and deployable software workflows for intelligent models.",
    display_order: 11,
    is_visible: true,
  },
  {
    id: "default-skill-12",
    name: "Data Science",
    category: "Artificial Intelligence and Data Science",
    description: "Statistical thinking, data exploration, modeling, and insight communication.",
    display_order: 12,
    is_visible: true,
  },
  {
    id: "default-skill-13",
    name: "AI Applications",
    category: "Artificial Intelligence and Data Science",
    description: "Applying artificial intelligence techniques to practical software and hardware problems.",
    display_order: 13,
    is_visible: true,
  },
  // C. Hardware and Electronics
  {
    id: "default-skill-14",
    name: "IoT",
    category: "Hardware and Electronics",
    description: "Connecting sensors, microcontrollers, and cloud interfaces for real-time monitoring and control.",
    display_order: 14,
    is_visible: true,
  },
  {
    id: "default-skill-15",
    name: "Embedded Systems",
    category: "Hardware and Electronics",
    description: "Integrating low-level firmware with electronic hardware for reliable physical computing.",
    display_order: 15,
    is_visible: true,
  },
  {
    id: "default-skill-16",
    name: "ESP32",
    category: "Hardware and Electronics",
    description: "Developing connected microcontroller prototypes with Wi-Fi, Bluetooth, and sensor arrays.",
    display_order: 16,
    is_visible: true,
  },
  {
    id: "default-skill-17",
    name: "Microcontrollers",
    category: "Hardware and Electronics",
    description: "Interfacing peripherals, digital/analog signals, and control loops on compact compute chips.",
    display_order: 17,
    is_visible: true,
  },
  {
    id: "default-skill-18",
    name: "Electronics",
    category: "Hardware and Electronics",
    description: "Understanding circuits, signal behavior, and communication foundations.",
    display_order: 18,
    is_visible: true,
  },
  {
    id: "default-skill-19",
    name: "Robotics",
    category: "Hardware and Electronics",
    description: "Combining actuation, sensing, control logic, and software intelligence.",
    display_order: 19,
    is_visible: true,
  },
  // D. Emerging Technologies
  {
    id: "default-skill-20",
    name: "Bioinformatics",
    category: "Emerging Technologies",
    description: "Exploring computational approaches to biological data and life science challenges.",
    display_order: 20,
    is_visible: true,
  },
  {
    id: "default-skill-21",
    name: "Computational Biology",
    category: "Emerging Technologies",
    description: "Applying algorithmic modeling and data analysis at the intersection of biology and computing.",
    display_order: 21,
    is_visible: true,
  },
  {
    id: "default-skill-22",
    name: "Intelligent Systems",
    category: "Emerging Technologies",
    description: "Designing cohesive systems where sensors, software, and AI models operate together.",
    display_order: 22,
    is_visible: true,
  },
];

export const DEFAULT_EDUCATION = [
  {
    id: "default-edu-1",
    institution: "BE Degree Program",
    qualification: "BE Electronics and Communication Engineering",
    description:
      "Pursuing foundational and applied engineering across electronics, communication systems, embedded hardware, signal processing, and digital design.",
    start_date: "",
    end_date: "",
    display_order: 1,
  },
  {
    id: "default-edu-2",
    institution: "Indian Institute of Technology Madras (IIT Madras)",
    qualification: "BS Data Science and Applications",
    description:
      "Developing strong foundations in programming, mathematics, data science, machine learning, and intelligent software systems.",
    start_date: "",
    end_date: "",
    display_order: 2,
  },
];

export const DEFAULT_INTERESTS = [
  {
    id: "default-int-1",
    title: "Artificial Intelligence",
    description: "Building adaptive systems that reason over data and augment human capability.",
    category: "Intelligence",
    is_visible: true,
  },
  {
    id: "default-int-2",
    title: "Robotics",
    description: "Bridging perception, kinematics, and autonomous software control in physical machines.",
    category: "Systems",
    is_visible: true,
  },
  {
    id: "default-int-3",
    title: "Semiconductor Technology",
    description: "Understanding the silicon foundations that drive modern computation and edge devices.",
    category: "Hardware",
    is_visible: true,
  },
  {
    id: "default-int-4",
    title: "Embedded Systems",
    description: "Engineering deterministic firmware and hardware co-design for constrained environments.",
    category: "Hardware",
    is_visible: true,
  },
  {
    id: "default-int-5",
    title: "Internet of Things",
    description: "Connecting distributed physical sensors with responsive cloud and edge pipelines.",
    category: "Connectivity",
    is_visible: true,
  },
  {
    id: "default-int-6",
    title: "Bioinformatics",
    description: "Applying computational tools and data science to decode complex biological systems.",
    category: "Life Science",
    is_visible: true,
  },
  {
    id: "default-int-7",
    title: "Intelligent Hardware",
    description: "Embedding machine learning awareness directly into smart devices and electronics.",
    category: "Convergence",
    is_visible: true,
  },
  {
    id: "default-int-8",
    title: "Future Computing",
    description: "Exploring emerging architectures where software, electronics, and science converge.",
    category: "Frontier",
    is_visible: true,
  },
];

export const DEFAULT_JOURNEY = [
  {
    id: "default-journey-1",
    title: "Academic Journey",
    description:
      "Pursuing dual tracks in Electronics and Communication Engineering and the BS in Data Science and Applications at IIT Madras.",
    date: "Ongoing",
    display_order: 1,
  },
  {
    id: "default-journey-2",
    title: "Technology Exploration",
    description:
      "Continuously exploring how software engineering, machine learning, and physical computing intersect.",
    date: "Ongoing",
    display_order: 2,
  },
  {
    id: "default-journey-3",
    title: "Software Development",
    description:
      "Developing full-stack web experiences with modern frameworks, clean architecture, and reliable backends.",
    date: "Ongoing",
    display_order: 3,
  },
  {
    id: "default-journey-4",
    title: "Hardware Experiments",
    description:
      "Prototyping with ESP32, microcontrollers, sensors, and embedded systems to bring code into the physical world.",
    date: "Ongoing",
    display_order: 4,
  },
  {
    id: "default-journey-5",
    title: "Research Interests",
    description:
      "Investigating topics across artificial intelligence, robotics, semiconductor technology, and bioinformatics.",
    date: "Ongoing",
    display_order: 5,
  },
  {
    id: "default-journey-6",
    title: "Future Ambitions",
    description:
      "Aiming to connect engineering disciplines to build meaningful, real-world intelligent technologies.",
    date: "Future Vision",
    display_order: 6,
  },
];
