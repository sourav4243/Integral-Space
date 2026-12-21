import type { Metadata } from "next";
import ProjectsComic from "./ProjectsComic";

export const metadata: Metadata = {
    title: "The Project Files — Integral-Space",
    description: "Sourav's projects as a comic book: systems, web apps and experiments, webbed in by Spidey.",
};

export default function ProjectsTwoPage() {
    return <ProjectsComic />;
}
