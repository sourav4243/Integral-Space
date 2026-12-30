import type { Metadata } from "next";
import LegacyProjects from "./LegacyProjects";

// The original projects page, kept for reference. It isn't linked anywhere on the site and
// asks search engines not to list it; /projects is the live design.
export const metadata: Metadata = {
    title: "Projects (original design) — Integral-Space",
    robots: { index: false, follow: false },
};

export default function ProjectsOriginalPage() {
    return <LegacyProjects />;
}
