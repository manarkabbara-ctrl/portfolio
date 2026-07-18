export type Project = {
  number: string;
  title: string;
  category: string;
  overview: string;
  concept?: string;
  role: string[];
  keyPoints: string[];
  tags: string[];
  images: { src: string; label: string }[];
};

export const architectureProjects: Project[] = [
  {
    number: "01",
    title: "Future Hospitality Hotel",
    category: "Archathon Competition · Featured Project",
    overview: "A future-oriented luxury hospitality destination built around time travel. Each floor represents a distinct historical era, with its own architectural language, atmosphere, culture, and guest experience.",
    concept: "A futuristic capsule replaces the traditional elevator, transporting guests vertically between historical periods and turning circulation into an immersive part of the journey.",
    role: ["Concept Development", "Architectural Design", "Space Planning", "Experience Design", "Presentation Development"],
    keyPoints: ["Era-based floor organization", "Capsule transportation system", "Podium + tower massing", "500-room destination hotel", "Integrated wellness, dining & entertainment"],
    tags: ["Hospitality", "Competition", "Experience"],
    images: [
      { src: "/projects/architecture/future-hospitality-hotel/01-main-hotel-concept.jpg", label: "Future Hospitality Hotel main concept" },
      { src: "/projects/architecture/future-hospitality-hotel/02-design-development.jpg", label: "Hotel design development and presentation studies" },
      { src: "/projects/architecture/future-hospitality-hotel/03-program-analysis.jpg", label: "Hospitality program and functional analysis" },
    ],
  },
  {
    number: "02",
    title: "National Library Landscape Design",
    category: "Landscape Architecture",
    overview: "A welcoming and cohesive public realm for the National Library, supporting cultural, educational, and social life through considered movement, gathering, and planting systems.",
    concept: "The proposal strengthens the relationship between building, landscape, and people while improving accessibility, environmental quality, and the identity of the site.",
    role: ["Landscape Design", "Site Planning", "Public Space Development", "Planting Strategy", "Presentation Development"],
    keyPoints: ["Clear pedestrian circulation", "Gathering and seating areas", "Softscape strategy", "Building–site integration", "Accessible public realm"],
    tags: ["Landscape", "Public Realm", "Planning"],
    images: [
      { src: "/projects/architecture/national-library-landscape/landscape-rendering.jpg", label: "National Library landscape and public realm" },
      { src: "/projects/architecture/national-library-landscape/presentation-boards.jpg", label: "Site planning and landscape presentation boards" },
    ],
  },
  {
    number: "03",
    title: "Qadam Urban Regeneration Master Plan",
    category: "Urban Planning Studio | Damascus, Syria",
    overview: "Designed a mixed-use urban master plan for the Al-Qadam district in Damascus, focusing on sustainable mobility, integrated public spaces, and a balanced urban framework that enhances connectivity and quality of life.",
    concept: "This urban regeneration proposal creates a more connected, livable, and sustainable Al-Qadam by integrating mobility networks, public spaces, residential and commercial functions, pedestrian-friendly routes, and community-oriented urban design.",
    role: ["Urban Planning", "Master Plan Design", "Mixed-Use Development Strategy", "Public Space Planning", "Sustainable Mobility Planning", "Urban Connectivity", "Presentation Development"],
    keyPoints: ["Urban regeneration strategy for Al-Qadam district in Damascus", "Mixed-use urban master plan", "Sustainable mobility and pedestrian-friendly circulation", "Integrated public spaces and community areas", "Balanced urban framework", "Improved connectivity and accessibility", "Quality of life and long-term urban development"],
    tags: ["Urban Regeneration", "Master Planning", "Public Realm"],
    images: [
      { src: "/projects/architecture/qadam-urban-regeneration/01-master-plan.jpg", label: "Qadam mixed-use urban regeneration master plan" },
    ],
  },
  {
    number: "04",
    title: "Landmark Train Station Terminal",
    category: "Architecture / Transportation",
    overview: "A large-scale transportation hub designed to bring passenger circulation, commercial activity, public movement, and rail infrastructure together within a clear landmark destination.",
    concept: "The proposal balances an expressive terminal identity with legible zoning and movement. Transparent public halls, generous arrival space, and a structured relationship to the rail platforms make technical planning part of the passenger experience.",
    role: ["Architectural Design", "Spatial Planning", "Passenger Circulation", "Technical Drawings"],
    keyPoints: ["Clear passenger movement", "Integrated commercial program", "Rail and public-space connection", "Legible functional zoning", "Landmark terminal identity"],
    tags: ["Transportation", "Planning", "Technical"],
    images: [
      { src: "/projects/architecture/landmark-train-station/main-terminal-visual.jpg", label: "Landmark terminal and rail infrastructure" },
      { src: "/projects/architecture/landmark-train-station/plans-sections.jpg", label: "Main façade and terminal identity" },
    ],
  },
];

export const graphicProjects: Project[] = [
  {
    number: "01",
    title: "Syrian Arab Archery Federation",
    category: "Visual Identity & Branding · Featured Project",
    overview: "A complete identity system designed to give the federation a professional, consistent, and recognizable presence rooted in sporting excellence and institutional credibility.",
    concept: "The visual language translates precision, focus, discipline, and strength into a modern official sports identity, connecting archery-inspired forms with a flexible communication system.",
    role: ["Visual Identity Design", "Brand Development", "Social Media Design", "Brand Guidelines", "Digital Assets"],
    keyPoints: ["Logo usage system", "Arabic & English typography", "Defined color palette", "Instagram identity", "Social templates & highlights"],
    tags: ["Branding", "Identity", "Sports"],
    images: [
      { src: "/projects/graphic-design/archery-federation/brand-identity-board.jpg", label: "Complete federation brand identity system" },
      { src: "/projects/graphic-design/archery-federation/instagram-preview.jpg", label: "Digital campaign application" },
      { src: "/projects/graphic-design/archery-federation/highlight-covers.jpg", label: "Instagram highlight cover system" },
    ],
  },
  {
    number: "02",
    title: "Al-Dandashi Educational Foundation",
    category: "Media, Graphic Design & Visual Communication",
    overview: "An ongoing visual communication system for educational, social, and community initiatives—from campaigns and awareness content to event coverage and promotional materials.",
    concept: "A clear, accessible visual direction that organizes information with care while maintaining the professional tone of an educational institution.",
    role: ["Graphic Design", "Social Media Design", "Visual Communication", "Content Creation", "Media Production"],
    keyPoints: ["Campaign design", "Awareness materials", "Event media", "Clear hierarchy", "Consistent multi-format communication"],
    tags: ["Social Impact", "Content", "Campaigns"],
    images: [
      { src: "/projects/graphic-design/dandashi-foundation/main-visual.jpg", label: "Foundation educational event visual" },
      { src: "/projects/graphic-design/dandashi-foundation/campaign-design.jpg", label: "Campaign design and institutional greeting" },
      { src: "/projects/graphic-design/dandashi-foundation/promotional-material.jpg", label: "Promotional communication material" },
    ],
  },
  {
    number: "03",
    title: "TEDxAlqassa",
    category: "Event Branding & Graphic Design",
    overview: "A visual communication and event media project supporting TEDxAlqassa through digital content, event communication materials, and media coverage assets.",
    concept: "The work maintains a clear and engaging TEDx visual presence while supporting audience engagement, event storytelling, and consistent communication across digital touchpoints.",
    role: ["Graphic Design", "Visual Communication", "Social Media Content", "Event Documentation", "Media Support"],
    keyPoints: ["TEDx event visual communication", "Event branding support", "Social media design", "Audience engagement materials", "Consistent identity application"],
    tags: ["Event Branding", "TEDx", "Social Media"],
    images: [
      { src: "/projects/graphic-design/tedx-alqassa/main-visual.jpg", label: "TEDxAlqassa main event visual" },
      { src: "/projects/graphic-design/tedx-alqassa/event-branding.jpg", label: "Event branding and visual consistency" },
      { src: "/projects/graphic-design/tedx-alqassa/social-media-design.jpg", label: "Social media communication design" },
      { src: "/projects/graphic-design/tedx-alqassa/event-documentation.jpg", label: "Event media and documentation asset" },
      { src: "/projects/graphic-design/tedx-alqassa/communication-material.jpg", label: "Communication and audience engagement material" },
    ],
  },
  {
    number: "04",
    title: "Event & Print Design Collection",
    category: "Event Communication, Print Design & Visual Materials",
    overview: "A curated collection of event and print design works, including identification badges, certificates, and communication materials developed for academic and professional initiatives.",
    concept: "The collection focuses on practical visual communication across printed and digital formats, using clean hierarchy, consistent spacing, and print-ready organization to support real event needs.",
    role: ["Graphic Design", "Print Design", "Event Communication Materials", "Certificate Design", "Identification Badge Design", "Layout Design", "Visual Communication"],
    keyPoints: ["Identification badge design", "Certificate layout system", "Formal typography and spacing", "Print-ready organization", "Academic event communication"],
    tags: ["Print Design", "Events", "Layout"],
    images: [
      { src: "/projects/graphic-design/event-print-design/main-visual.jpg", label: "Certificate design and formal print layout" },
      { src: "/projects/graphic-design/event-print-design/badges-design.jpg", label: "Identification badge design and event hierarchy" },
    ],
  },
  {
    number: "05",
    title: "Selected Graphic Design Works",
    category: "Graphic Design / Visual Communication",
    overview: "A curated edit of social media designs, branding studies, TEDxAlqassa-related work, posters, and visual communication materials.",
    role: ["Art Direction", "Graphic Design", "Content Design"],
    keyPoints: ["Posters", "Editorial layouts", "Social content"],
    tags: ["Selected Works", "Posters", "Digital"],
    images: [
      { src: "/projects/graphic-design/selected/work-01.jpg", label: "Selected work 01" },
      { src: "/projects/graphic-design/selected/work-02.jpg", label: "Selected work 02" },
      { src: "/projects/graphic-design/selected/work-03.jpg", label: "Selected work 03" },
    ],
  },
];
