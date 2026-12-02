import { PageTitle } from "components/common/PageTitle";

export default function About() {
  return (
    <div className="flex flex-col px-8">
      <PageTitle>
        Hey! I{`'`}m Brite
        <span className="inline-block ml-2 animate-waving-hand">👋</span>
      </PageTitle>
      <div className="flex flex-col text-xl">
        <p className="py-2">This is my blog, journal and resources.</p>
        <p className="py-2">More about me soon.</p>
      </div>
    </div>
  );
}
