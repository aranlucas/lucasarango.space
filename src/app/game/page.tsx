import { getResume } from "@/lib/resume";
import { SITE_OPEN_GRAPH } from "@/lib/site";

import { CareerDig } from "./career-dig";
import { discoveries } from "./hunt";

export const metadata = {
  title: "Career Dig",
  description:
    "Dig for buried clues to Lucas Arango’s work, education and projects on a miniature island.",
  alternates: { canonical: "/game" },
  openGraph: { ...SITE_OPEN_GRAPH, url: "/game" },
};

export default async function GamePage() {
  const resume = await getResume();

  return <CareerDig name={resume.name} finds={discoveries(resume)} />;
}
