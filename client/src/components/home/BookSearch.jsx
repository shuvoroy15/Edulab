
import React, { useState } from "react";
import { Search, BookOpen, UserRound, Tag } from "lucide-react";

export default function BookSearch() {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();

    if (!searchQuery.trim()) return;

    // Search functionality will be connected to the backend API later.
    console.log("Book search:", searchQuery.trim());
  };

  return (
    <section className="bg-[#F7F8FA] px-6 py-16 md:px-10 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58A35]">
            Smart Library Search
          </span>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#142B45] sm:text-4xl">
            Find your next great read.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base">
            Search the library collection by book title, author, or subject
            and discover resources for your academic journey.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mt-9 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-lg shadow-[#142B45]/5 sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-center gap-3 px-3">
            <Search className="shrink-0 text-[#D6A84F]" size={22} />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by title, author, or subject..."
              className="w-full border-0 bg-transparent py-4 text-sm text-[#142B45] outline-none placeholder:text-gray-400 focus:ring-0"
              aria-label="Search books"
            />
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#142B45] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#203D5B]"
          >
            <Search size={17} />
            Search Library
          </button>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-gray-500 shadow-sm">
            <BookOpen size={14} className="text-[#D6A84F]" />
            Book Titles
          </span>

          <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-gray-500 shadow-sm">
            <UserRound size={14} className="text-[#D6A84F]" />
            Authors
          </span>

          <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-gray-500 shadow-sm">
            <Tag size={14} className="text-[#D6A84F]" />
            Subjects
          </span>
        </div>
      </div>
    </section>
  );
}
