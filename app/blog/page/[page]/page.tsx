import { notFound } from "next/navigation";
import { serverSideCmsClient } from "api/services/cms/cms.client";
import { BlogHeader } from "components/blog/BlogHeader";
import { BlogList } from "components/blog/BlogList";
import { POSTS_PER_PAGE } from "app/constants";
import { isArticle } from "types/guards";

export default async function BlogListPage({
  params,
}: {
  params: { page: string };
}) {
  const currentPage = parseInt(params.page, 10);
  const articles = await serverSideCmsClient.getDatabaseEntries(
    process.env.BLOG_DB_ID,
    isArticle
  );
  const totalPages = Math.ceil(articles.length / POSTS_PER_PAGE);

  if (!Number.isInteger(currentPage) || currentPage < 2 || currentPage > totalPages) {
    throw notFound();
  }

  return (
    <div className="flex flex-col px-8">
      <BlogHeader />
      <BlogList data={articles} currentPage={currentPage} />
    </div>
  );
}

export async function generateStaticParams() {
  const articles = await serverSideCmsClient.getDatabaseEntries(
    process.env.BLOG_DB_ID,
    isArticle
  );
  const totalPages = Math.ceil(articles.length / POSTS_PER_PAGE);

  // Page 1 is served by /blog itself; generate /blog/page/2 and beyond.
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({
    page: String(i + 2),
  }));
}
