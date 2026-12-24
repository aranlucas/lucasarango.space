import { ArrowUpRight } from "lucide-react";

import { PostBody } from "@/components/post-body";
import { PostList } from "@/components/post-list";
import { ProjectLine } from "@/components/project-line";
import { SectionHeading } from "@/components/section-heading";
import { PROJECTS } from "@/lib/projects";
import { formatDate } from "@/lib/utils";

import { findProject } from "./find-project";

type Props = { params: Promise<{ slug: string }> };

type OutsideLineProps = { href: string; title: string; label: string };

type OtherProjectsProps = { current: string };

/** A line that leaves the site, like the source or the hosted app. */
function OutsideLine({ href, title, label }: OutsideLineProps) {
  return (
    <li>
      <a href={href} className="line-item line-link">
        <span className="line-title">{title}</span>
        <span className="line-leader" aria-hidden="true" />
        <span className="line-qty">
          {label} <ArrowUpRight aria-hidden="true" size={14} />
        </span>
      </a>
    </li>
  );
}

function OtherProjects({ current }: OtherProjectsProps) {
  return (
    <section aria-labelledby="projects">
      <SectionHeading id="projects">Other things I’m building</SectionHeading>
      <ul className="line-items">
        {PROJECTS.filter(({ slug }) => slug !== current).map((project) => (
          <li key={project.slug}>
            <ProjectLine project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function ProjectContent({ params }: Props) {
  const project = await findProject(params);

  return (
    <article className="reading-article">
      <header>
        <h1 className="article-title">{project.name}</h1>
        <p className="post-meta">{project.status}</p>
        <hr />
      </header>
      <PostBody markdown={`${project.description}\n\n${project.about}`} />
      <ul className="line-items">
        <OutsideLine href={project.source} title="Source code" label="GitHub" />
        {project.demo !== undefined && (
          <OutsideLine href={project.demo} title="Hosted app" label="Open" />
        )}
      </ul>
      <hr />
      <section aria-labelledby="status">
        <SectionHeading
          id="status"
          aside={
            <span className="tally">
              Checked{" "}
              <time dateTime={project.checked}>{formatDate(project.checked, "medium")}</time>
            </span>
          }
        >
          Where it stands
        </SectionHeading>
        <PostBody markdown={project.now} />
      </section>
      <hr />
      <section aria-labelledby="posts">
        <SectionHeading id="posts">Read about it</SectionHeading>
        {project.posts.length > 0 ? (
          <PostList posts={project.posts} summaries />
        ) : (
          <p className="text-muted-foreground">I haven’t published a post about this one yet.</p>
        )}
      </section>
      <hr className="rule-double" />
      <OtherProjects current={project.slug} />
    </article>
  );
}
