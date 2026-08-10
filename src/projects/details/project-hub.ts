import type { ProjectDetail } from "../types";

const detail: ProjectDetail = {
  slug: "project-hub",
  description: [
    "Project Hub is a fast, searchable catalog for browsing independent projects.",
    "Each project keeps its own route, metadata, and launch links while remaining a peer in the shared registry.",
  ],
  media: [
    {
      src: "/media/project-hub/catalog.png",
      alt: "Project Hub catalog showing featured projects, filters, and Explorer and Table views",
      caption: "The live project catalog with featured entries, URL search, and view controls.",
    },
  ],
  links: [
    {
      label: "Launch",
      href: "https://project-hub-topaz-one.vercel.app",
      kind: "launch",
    },
    {
      label: "Repository",
      href: "https://github.com/dirtious15/project-hub",
      kind: "repository",
    },
  ],
};

export default detail;
