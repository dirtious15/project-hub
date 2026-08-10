import type { ProjectDetail } from "../types";

const detail: ProjectDetail = {
  slug: "polar-os",
  description: [
    "Polar OS turns venue schematics and placed equipment into coordinated live-event production plans.",
    "It calculates cable runs, looms, couplers, bills of materials, truck packs, and printable pull sheets.",
  ],
  media: [
    {
      src: "/media/polar-os/workspace.png",
      alt: "Polar OS event workspace showing production events and planning controls",
      caption: "The event workspace used to open, create, share, and export production plans.",
    },
    {
      src: "/media/polar-os/power-distribution.png",
      alt: "Polar OS power distribution schematic for Wobbleland 2026",
      caption: "A generated power and signal distribution plan for a live production event.",
    },
  ],
  links: [
    {
      label: "Repository",
      href: "https://github.com/dirtious15/polar-os",
      kind: "repository",
    },
  ],
};

export default detail;
