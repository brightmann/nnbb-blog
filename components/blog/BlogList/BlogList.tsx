"use client";

import { FC, useCallback, useMemo } from "react";
import Link from "next/link";
import { SearchList } from "components/common/SearchList";
import { BlogLinkCard } from "components/blog/BlogLinkCard";
import { Article } from "types/cms";
import { PATHS, POSTS_PER_PAGE } from "app/constants";

interface BlogListProps {
  data: Article[];
  currentPage?: number;
}

export const BlogList: FC<BlogListProps> = ({ data, currentPage = 1 }) => {
  const sorted = useMemo(
    () =>
      data
        .filter(({ published }) => new Date(published) < new Date())
        .sort(
          (a, b) =>
            b.published.localeCompare(a.published) ||
            b.created.localeCompare(a.created)
        ),
    [data]
  );

  const totalPages = Math.max(1, Math.ceil(sorted.length / POSTS_PER_PAGE));

  const fetchData = useCallback(
    (query: string) => {
      const matches = sorted.filter(
        ({ title, summary, tags }) =>
          title.toLowerCase().includes(query) ||
          summary.toLowerCase().includes(query) ||
          tags.some(({ name }) => name.toLowerCase().includes(query))
      );
      // Search looks across every post; the unpaginated view shows one page.
      if (query) return matches;
      const start = (currentPage - 1) * POSTS_PER_PAGE;
      return matches.slice(start, start + POSTS_PER_PAGE);
    },
    [sorted, currentPage]
  );

  const linkClass =
    "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white";

  const footer =
    totalPages > 1 ? (
      <div className="flex justify-between mt-4 mb-8">
        {currentPage > 1 ? (
          <Link
            className={linkClass}
            href={
              currentPage - 1 === 1
                ? PATHS.BLOG
                : `${PATHS.BLOG}/page/${currentPage - 1}`
            }
          >
            &larr; Prev
          </Link>
        ) : (
          <span />
        )}
        {currentPage < totalPages ? (
          <Link
            className={linkClass}
            href={`${PATHS.BLOG}/page/${currentPage + 1}`}
          >
            Next &rarr;
          </Link>
        ) : (
          <span />
        )}
      </div>
    ) : null;

  return (
    <SearchList<Article>
      ListItem={BlogLinkCard}
      fetchData={fetchData}
      footer={footer}
      keyExtractor={({ id }) => id}
      placeholder="Search Articles"
    />
  );
};
