"use client";

import { useRef, useState } from "react";

import { PostList } from "@/components/post-list";
import { SectionHeading } from "@/components/section-heading";
import { searchPostIndex, type IndexedPost } from "@/lib/post-search";
import { TOPIC_LABELS, topicsIn, type Topic } from "@/lib/topics";

type ArchiveProps = { posts: IndexedPost[] };

type SearchBoxProps = {
  ref: React.Ref<HTMLInputElement>;
  query: string;
  search: (query: string) => void;
  /** Absent while there is nothing to clear. */
  clear?: () => void;
};

type TopicFilterProps = {
  topics: Topic[];
  current: Topic | undefined;
  choose: (topic?: Topic) => void;
};

type SearchResultsProps = ArchiveProps & {
  query: string;
  topic: Topic | undefined;
  browseAll: () => void;
};

function matchCount(count: number, search: string, topic: Topic | undefined) {
  if (search === "" && topic === undefined) {
    return "";
  }

  const noun = `${search === "" ? "" : "matching "}${count === 1 ? "post" : "posts"}`;

  return `${count} ${noun}${topic === undefined ? "" : ` filed under ${TOPIC_LABELS[topic]}`}`;
}

export function WritingArchive({ posts }: ArchiveProps) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<Topic>();
  const inputRef = useRef<HTMLInputElement>(null);
  const search = query.trim();

  const matches =
    search === "" && topic === undefined
      ? posts
      : searchPostIndex(posts, { query: search, topic }).posts;

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  const browseAll = () => {
    setTopic(undefined);
    clear();
  };

  return (
    <>
      <SearchBox
        ref={inputRef}
        query={query}
        search={setQuery}
        clear={search === "" ? undefined : clear}
      />
      <TopicFilter topics={topicsIn(posts)} current={topic} choose={setTopic} />
      <p role="status" className="sr-only">
        {matchCount(matches.length, search, topic)}
      </p>
      {search === "" ? (
        <YearArchive posts={matches} />
      ) : (
        <SearchResults posts={matches} query={search} topic={topic} browseAll={browseAll} />
      )}
    </>
  );
}

function SearchBox({ ref, query, search, clear }: SearchBoxProps) {
  return (
    <search className="writing-search">
      <label htmlFor="writing-query">Search writing</label>
      <div className="writing-search-controls">
        <input
          ref={ref}
          id="writing-query"
          type="search"
          value={query}
          onChange={(event) => {
            search(event.target.value);
          }}
          maxLength={200}
          placeholder="A topic, project, or question"
        />
        {clear !== undefined && (
          <button type="button" onClick={clear}>
            Clear
          </button>
        )}
      </div>
    </search>
  );
}

/** One topic at a time, printed like the nav tabs: the current one inverts to solid ink. */
function TopicFilter({ topics, current, choose }: TopicFilterProps) {
  if (topics.length === 0) {
    return null;
  }

  return (
    <div className="writing-topics" role="group" aria-labelledby="writing-topics-label">
      <span id="writing-topics-label" className="tally">
        Topic
      </span>
      <button
        type="button"
        aria-pressed={current === undefined}
        onClick={() => {
          choose();
        }}
      >
        All
      </button>
      {topics.map((topic) => (
        <button
          key={topic}
          type="button"
          aria-pressed={current === topic}
          onClick={() => {
            if (current === topic) {
              choose();
            } else {
              choose(topic);
            }
          }}
        >
          {TOPIC_LABELS[topic]}
        </button>
      ))}
    </div>
  );
}

function YearArchive({ posts }: ArchiveProps) {
  const years = Map.groupBy(posts, (post) => post.date.slice(0, 4));

  return [...years].map(([year, yearPosts]) => (
    <section key={year} aria-labelledby={`y${year}`}>
      <SectionHeading
        id={`y${year}`}
        className="tabular-nums"
        aside={<span className="tally">Qty {yearPosts.length}</span>}
      >
        {year}
      </SectionHeading>
      <PostList posts={yearPosts} summaries />
    </section>
  ));
}

function SearchResults({ posts, query, topic, browseAll }: SearchResultsProps) {
  return (
    <section aria-labelledby="search-results">
      <SectionHeading id="search-results" aside={<span className="tally">Qty {posts.length}</span>}>
        Search results
      </SectionHeading>
      {posts.length === 0 ? (
        <p className="mbe-6 text-sm text-muted-foreground">
          No posts matched “{query}”{topic !== undefined && <> in {TOPIC_LABELS[topic]}</>}. Try
          another topic or{" "}
          <button type="button" className="text-link" onClick={browseAll}>
            browse all writing
          </button>
          .
        </p>
      ) : (
        <PostList posts={posts} summaries />
      )}
    </section>
  );
}
