
import React from "react";
import { ArrowRight, Search, Clock3 } from "lucide-react";

export default function HeroBanner() {
  const handleExplore = () => {
    document.getElementById("discover")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <section className="hero relative flex min-h-[680px] items-center overflow-hidden bg-[#142B45]">
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#142B45] via-[#142B45] to-[#203D5B]" />

      <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-[#D6A84F]/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-24 pt-36 md:px-10 lg:px-12">
        <div className="max-w-3xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm text-white/80">
            <span className="h-2 w-2 rounded-full bg-[#D6A84F]" />
            Your University Library, Reimagined
          </div>

          <h1 className="font-display text-5xl font-semibold leading-[1.15] tracking-tight text-white sm:text-6xl lg:text-7xl">
            A world of ideas.
            <span className="mt-2 block text-[#D6A84F]">
              Within your reach.
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/70 sm:text-lg">
            Discover knowledge, explore inspiring books, and make your
            university learning experience smarter with EDULAB.
          </p>

          {/* Search Box */}
          <div className="mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl border border-white/15 bg-white p-2 shadow-2xl shadow-black/20 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search size={21} className="shrink-0 text-[#142B45]/50" />
              <input
                type="text"
                placeholder="Search books, authors, subjects..."
                className="w-full border-0 bg-transparent py-3 text-sm text-[#142B45] outline-none placeholder:text-gray-400 focus:ring-0"
              />
            </div>

            <button
              type="button"
              onClick={handleExplore}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D6A84F] px-6 py-4 text-sm font-semibold text-[#142B45] transition hover:bg-[#e5bd70]"
            >
              Explore Books
              <ArrowRight size={17} />
            </button>
          </div>

          {/* Highlights */}
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-white/70">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A84F]" />
              Curated Collections
            </span>

            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A84F]" />
              Built for Students
            </span>

            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A84F]" />
              Easy Book Requests
            </span>
          </div>
        </div>

        {/* Bottom Right Note */}
        <div className="mt-16 flex items-center gap-3 border-t border-white/15 pt-6 sm:mt-20 sm:max-w-xs sm:border-t-0 sm:pt-0 lg:absolute lg:bottom-16 lg:right-12">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D6A84F]/40 bg-[#D6A84F]/10">
            <Clock3 size={20} className="text-[#D6A84F]" />
          </div>

          <div>
            <p className="text-sm font-semibold text-white">
              Explore
            </p>
            <p className="mt-1 text-xs text-white/60">
              Learn without limits
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
