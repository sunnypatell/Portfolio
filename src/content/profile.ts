// what every route needs in the browser, kept apart so the shared bundle never carries site.ts

export const siteUrl = "https://www.sunnypatel.net";

// the one social card every route shares
export const ogImage = {
  url: "/og-image.png",
  width: 2560,
  height: 1280,
  alt: "Sunny Patel, I build the whole stack, from the screen to the silicon",
};

export const profile = {
  name: "Sunny Patel",
  role: "Software Developer",
  location: "Greater Toronto Area, Canada",
  email: "sunnypatel124555@gmail.com",
  resume: "/resume",
  resumeFile: "/Sunny-Patel-Resume.pdf",
  socials: {
    github: "https://github.com/sunnypatell",
    linkedin: "https://www.linkedin.com/in/sunny-patel-30b460204",
  },
  status: {
    available: "Open to software roles",
  },
  intro:
    "I build full-stack software **people actually use**, and I understand it **the whole way down**, to the systems most apps just sit on top of. Give me the hardest problem in your stack, the one that has to hold, and I'll **own it end to end**.",
} as const;

// no "Contact" here on purpose: the "Get in touch" button in the header already
// goes to /contact, so a second link would be redundant.
export const navLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
] as const;
