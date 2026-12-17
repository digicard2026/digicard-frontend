import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Compass,
  CreditCard,
  FileText,
  Globe,
  GraduationCap,
  Hammer,
  HardHat,
  Image,
  Laptop,
  Layers,
  LayoutGrid,
  Megaphone,
  Palette,
  Rocket,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  UserRound,
} from "lucide-react";

export const featureMeta = {
  "Student Identity": {
    icon: GraduationCap,
    caption: "Verified student digital profile & credentials",
  },
  "Digital Card": {
    icon: CreditCard,
    caption: "Shareable smart card with QR & NFC support",
  },
  "Professional Card": {
    icon: CreditCard,
    caption: "Executive credential card for practice & clients",
  },
  Profile: {
    icon: UserRound,
    caption: "Bio, contact actions, links & achievements",
  },
  Portfolio: {
    icon: BriefcaseBusiness,
    caption: "Curated work samples, case studies & outcomes",
  },
  "Skill Passport": {
    icon: ShieldCheck,
    caption: "Skills, certifications & verified competencies",
  },
  "CV Builder": {
    icon: FileText,
    caption: "Structured resume & qualification builder",
  },
  CV: {
    icon: FileText,
    caption: "Downloadable & shareable curriculum vitae",
  },
  "Mini Website": {
    icon: Globe,
    caption: "Complete personal web presence in one link",
  },
  "Project Showcase": {
    icon: Layers,
    caption: "Technical projects, milestones & specs",
  },
  "Project Gallery": {
    icon: LayoutGrid,
    caption: "Visual showcase of featured projects",
  },
  "Service Catalogue": {
    icon: ShoppingBag,
    caption: "Structured list of offerings, rates & inquiries",
  },
  Gallery: {
    icon: Image,
    caption: "High-resolution media & creative portfolio grid",
  },
};

export const proIdentityOptions = [
  {
    value: "student",
    title: "Student Identity",
    description: "School, college and university students",
    icon: GraduationCap,
    features: ["Student Identity", "Profile", "Portfolio", "Skill Passport"],
  },
  {
    value: "graduate",
    title: "Graduate Identity",
    description: "Fresh graduates and first-time job seekers",
    icon: Award,
    features: ["Profile", "CV Builder", "Skill Passport"],
  },
  {
    value: "professional",
    title: "Professional Identity",
    description: "Salaried employees and working professionals",
    icon: BriefcaseBusiness,
    roles: [
      {
        value: "doctors",
        title: "Doctors",
        icon: Stethoscope,
        features: ["Digital Card", "Profile", "Portfolio", "CV", "Mini Website"],
      },
      {
        value: "principals",
        title: "Principals",
        icon: Building2,
        features: ["Digital Card", "Profile", "Portfolio", "CV"],
      },
      {
        value: "lawyers",
        title: "Lawyers",
        icon: Scale,
        features: ["Professional Card", "Profile", "Portfolio", "CV"],
      },
      {
        value: "engineers",
        title: "Engineers",
        icon: HardHat,
        features: ["Profile", "Portfolio", "Project Showcase", "CV"],
      },
      {
        value: "architects",
        title: "Architects",
        icon: Compass,
        features: ["Profile", "Portfolio", "Project Gallery"],
      },
    ],
  },
  {
    value: "entrepreneur",
    title: "Entrepreneur Identity",
    description: "Founders, business owners and startup promoters",
    icon: Rocket,
    features: ["Digital Card", "Profile", "Portfolio", "Mini Website"],
  },
  {
    value: "freelancer",
    title: "Freelancer Identity",
    description: "Designers, developers, writers and independent workers",
    icon: Laptop,
    features: ["Profile", "Portfolio", "Service Catalogue"],
  },
  {
    value: "consultant",
    title: "Consultant Identity",
    description: "Business, financial, legal and management consultants",
    icon: Hammer,
    features: ["Digital Card", "Profile", "Portfolio", "Mini Website"],
  },
  {
    value: "educator",
    title: "Educator Identity",
    description: "Teachers, professors, tutors and trainers",
    icon: BookOpen,
    features: ["Digital Card", "Profile", "Portfolio", "CV Builder"],
  },
  {
    value: "healthcare",
    title: "Healthcare Identity",
    description: "Doctors, nurses, therapists and healthcare professionals",
    icon: Stethoscope,
    features: ["Digital Card", "Profile", "Portfolio", "CV", "Mini Website"],
  },
  {
    value: "creative",
    title: "Creative Identity",
    description: "Artists, photographers, musicians, designers and content creators",
    icon: Palette,
    features: ["Profile", "Portfolio", "Gallery"],
  },
  {
    value: "public_community",
    title: "Public & Community Identity",
    description: "Speakers, social workers, authors, coaches and community leaders",
    icon: Megaphone,
    features: ["Profile", "Portfolio", "Project Gallery"],
  },
];

export const getProIdentityByValue = (value) =>
  proIdentityOptions.find((item) => item.value === value) || proIdentityOptions[0];
