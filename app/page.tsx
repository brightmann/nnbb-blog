import Link from "next/link";
import { BlogHighlightCard } from "components/home/BlogHighlightCard";
import { ArrowRightIcon } from "icons/arrow-right";
import { PATHS } from "./constants";
import { serverSideCmsClient } from "api/services/cms/cms.client";
import { isArticle } from "types/guards";

const GRADIENTS: string[] = [
  "from-gray-300 to-gray-500",
  "from-gray-700 to-gray-300",
  "from-gray-500 to-gray-700",
];

export default async function Home() {
  const articles = (
    await serverSideCmsClient.getDatabaseEntries(
      process.env.BLOG_DB_ID,
      isArticle
    )
  )
    .sort(
      (a, b) =>
        b.published.localeCompare(a.published) ||
        b.created.localeCompare(a.created)
    )
    .slice(0, 3);

  return (
    <div className="px-8">
      <div className="flex flex-col justify-top align-top mb-8 sm:mb-14 text-center sm:text-left">
        <h1 className="font-bold text-2xl md:text-4xl mb-8 tracking-tight text-gray-700 dark:text-white">
          blog of brite
        </h1>
        <h2 className="text-gray-700 dark:text-gray-200 md:text-xl text-xl">
          My corner of the internet.
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-base sm:mr-4">
          Blog, journal and resources.
        </p>
      </div>
      <h3 className="font-bold text-2xl md:text-4xl tracking-tight my-6">
        Articles
      </h3>
      <div className="flex gap-6 flex-col md:flex-row overflow-hidden pb-4">
        {articles.map((article, i) => (
          <BlogHighlightCard
            key={article.id}
            slug={`${article.published}/${article.slug}`}
            title={article.title}
            gradient={GRADIENTS[i % GRADIENTS.length]!}
          />
        ))}
      </div>
      <Link className="flex text-lg justify-end" href={PATHS.BLOG}>
        More articles{" "}
        <span className="my-auto">
          <ArrowRightIcon width={20} height={20} />
        </span>
      </Link>
      <hr className="my-4 border-b-2" />

      <Link className="flex text-lg justify-end" href={PATHS.RESOURCES}>
        Resources I use{" "}
        <span className="my-auto">
          <ArrowRightIcon width={20} height={20} />
        </span>
      </Link>
      <hr className="my-4 border-b-2" />
    </div>
  );
}
