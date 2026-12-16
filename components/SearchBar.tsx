"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { isMenuPage } from "@/lib/menu";
import { searchHref } from "@/lib/nav";

/** Pinned above the tab bar on every page. Filters Explore as you type; elsewhere, Enter opens Explore. */
export function SearchBar() {
  const router = useRouter();
  const path = usePathname();
  const onExplore = path === "/explore";
  const [query, setQuery] = useState(useSearchParams().get("q") ?? "");
  if (isMenuPage(path)) return null;

  return (
    <form
      role="search"
      className="searchbar"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(searchHref(query));
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
      </svg>
      <input
        type="search"
        aria-label="Search markets"
        placeholder="Search markets"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          if (onExplore) router.replace(searchHref(e.target.value));
        }}
      />
    </form>
  );
}
