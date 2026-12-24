import { ArrowUpRight } from "lucide-react";

import { ProjectLine } from "@/components/project-line";
import { SectionHeading } from "@/components/section-heading";
import { TextLink } from "@/components/site-header";
import { PROJECTS } from "@/lib/projects";

// The default status says nothing the Source link does not.
const DEFAULT_STATUS = "Source available";

/** Projects as receipt lines: each line opens its page; the note keeps the direct links. */
export function ProjectsSection() {
  return (
    <section aria-labelledby="projects">
      <SectionHeading id="projects" aside={<span className="tally">Qty {PROJECTS.length}</span>}>
        Things I’m building
      </SectionHeading>
      <ul className="line-items project-lines">
        {PROJECTS.map((project) => (
          <li key={project.slug}>
            <ProjectLine project={project} />
            <div className="line-note">
              <p>{project.description}</p>
              {project.status !== DEFAULT_STATUS && <p className="mbs-1">{project.status}</p>}
              <div className="flex flex-wrap items-center gap-x-4 py-1">
                <TextLink href={project.source} className="whitespace-nowrap">
                  Source
                  <ArrowUpRight aria-hidden="true" className="inline" size={13} />
                  <span className="sr-only"> for {project.name}</span>
                </TextLink>
                {project.demo !== undefined && (
                  <TextLink href={project.demo}>
                    Open app
                    <ArrowUpRight aria-hidden="true" size={13} />
                  </TextLink>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
