import { ArrowUpRight, ExternalLink, Pickaxe } from "lucide-react";
import Link from "next/link";

import { PageTransition } from "@/components/page-transition";
import { PrintButton } from "@/components/print-button";
import { SectionHeading } from "@/components/section-heading";
import { TextLink } from "@/components/site-header";
import { formatMonth, getResume, LOOKING_FOR, type Resume, type ResumeProject } from "@/lib/resume";
import { markdownAlternate, SITE_OPEN_GRAPH } from "@/lib/site";

import { Bullets, EarlierRoles, Role } from "./role";

type ProjectProps = { project: ResumeProject };

type ResumeHeaderProps = { resume: Resume };

type ExperienceProps = { roles: Resume["roles"] };

type WritingProps = { publications: Resume["publications"] };

type SkillsProps = { skills: Resume["skills"] };

type EducationProps = { education: Resume["education"] };

export const metadata = {
  title: "Resume",
  description:
    "Lucas Arango’s experience at DoorDash, AWS, and Amazon: AI products, agent platforms, cloud services, and production reliability.",
  alternates: { canonical: "/resume", types: markdownAlternate("/resume.md") },
  openGraph: { ...SITE_OPEN_GRAPH, url: "/resume" },
};

export default async function ResumePage() {
  const resume = await getResume();

  return (
    <PageTransition>
      <article className="resume-article" data-resume="" aria-label="Résumé">
        <ResumeHeader resume={resume} />

        <section aria-labelledby="summary">
          <SectionHeading id="summary">Summary</SectionHeading>
          <p className="mbe-4 text-pretty">{resume.summary}</p>
          <p className="text-sm/relaxed text-muted-foreground">{LOOKING_FOR}</p>
        </section>

        <Experience roles={resume.roles} />

        <section aria-labelledby="projects">
          <SectionHeading id="projects">Personal projects</SectionHeading>
          <div className="flex flex-col gap-6">
            {resume.projects.map((project) => (
              <Project key={project.name} project={project} />
            ))}
          </div>
          <Link
            href="/#projects"
            className="mbs-4 inline-block text-sm text-primary underline underline-offset-3 print:hidden"
          >
            Explore selected projects and source code
          </Link>
        </section>

        <Writing publications={resume.publications} />
        <Skills skills={resume.skills} />
        <Education education={resume.education} />
      </article>
    </PageTransition>
  );
}

function Project({ project }: ProjectProps) {
  return (
    <div>
      <h3 className="mbe-3 font-semibold">
        {project.url === undefined ? (
          project.name
        ) : (
          <TextLink href={project.url}>{project.name}</TextLink>
        )}
      </h3>
      <Bullets items={project.bullets} />
    </div>
  );
}

const isInternship = (role: Resume["roles"][number]) => /\bintern\b/iu.test(role.title);

/** Full roles first; internships fold into a compact "Earlier" list. */
function Experience({ roles }: ExperienceProps) {
  const main = roles.filter((role) => !isInternship(role));

  const earlier = roles.filter((role) => isInternship(role));

  return (
    <section aria-labelledby="experience">
      <SectionHeading id="experience">Experience</SectionHeading>
      <ol className="flex flex-col gap-8">
        {main.map((role, index) => (
          <Role
            key={`${role.company}-${role.dates}`}
            role={role}
            // The two most recent roles carry the Ask prompt; repeated further down it reads as noise.
            askable={index < 2}
          />
        ))}
      </ol>
      <EarlierRoles roles={earlier} />
    </section>
  );
}

// The page prints Lucas's name once, as its title; the tab already says Resume.
function ResumeHeader({ resume }: ResumeHeaderProps) {
  return (
    <header className="text-center">
      <h1 className="page-title mbe-2">{resume.name}</h1>
      <p className="receipt-sub">
        {resume.title} · {resume.location}
      </p>
      <div className="resume-tools">
        <p className="resume-contact">
          {resume.profiles.map((profile) => (
            <TextLink key={profile.href} href={profile.href}>
              <span className="print:hidden">
                {profile.network}
                <ArrowUpRight aria-hidden="true" size={14} />
              </span>
              <span className="hidden print:inline">{profile.label}</span>
            </TextLink>
          ))}
        </p>
        <span className="line-leader print:hidden" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 print:hidden">
          <PrintButton />
          <Link href="/game" prefetch={false} className="game-link">
            <Pickaxe size={16} aria-hidden="true" />
            Play Career Dig
          </Link>
        </div>
      </div>
      <hr className="rule-double" />
    </header>
  );
}

function Writing({ publications }: WritingProps) {
  return (
    <section aria-labelledby="writing">
      <SectionHeading id="writing">Writing</SectionHeading>
      <ul className="flex flex-col gap-2 text-sm/relaxed">
        {publications.map((post) => (
          <li key={post.href}>
            <TextLink href={post.href} className="inline-flex items-center gap-1">
              {post.title}
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </TextLink>
            <span className="text-muted-foreground">
              {" "}
              · {post.publisher}, {formatMonth(post.date)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Skills({ skills }: SkillsProps) {
  return (
    <section aria-labelledby="skills">
      <SectionHeading id="skills">Skills</SectionHeading>
      <dl className="flex flex-col gap-3 text-sm/relaxed">
        {skills.map((skill) => (
          <div key={skill.category}>
            <dt className="font-semibold">{skill.category}</dt>
            <dd className="text-pretty">{skill.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Education({ education }: EducationProps) {
  return (
    <section aria-labelledby="education">
      <SectionHeading id="education">Education</SectionHeading>
      {education.map((school) => (
        <div key={school.school}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="font-semibold">{school.school}</h3>
            <span className="tally">{school.dates}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {school.degree}, {school.location}
          </p>
        </div>
      ))}
    </section>
  );
}
