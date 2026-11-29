
import React from "react";
import { ArrowRight, BookOpen } from "lucide-react";

const featuredBooks = [
  {
    title: "The Design of Everyday Things",
    author: "Don Norman",
    category: "DESIGN & INNOVATION",
    image:
      "https://covers.openlibrary.org/b/isbn/9780465050659-L.jpg",
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "COMPUTER SCIENCE",
    image:
      "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
  },
  {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    category: "PSYCHOLOGY",
    image:
      "https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg",
  },
  {
    title: "The Pragmatic Programmer",
    author: "David Thomas & Andrew Hunt",
    category: "SOFTWARE ENGINEERING",
    image:
      "https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg",
  },
];

export default function FeaturedBooks() {
  return (
    <section
      id="discover"
      className="bg-[#F7F8FA] px-6 py-20 md:px-10 lg:px-12"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58A35]">
              Handpicked For You
            </span>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#142B45] sm:text-4xl">
              Find something remarkable.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500">
              Explore selected books that inspire curiosity, creativity,
              and lifelong learning.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById("categories")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#142B45] transition hover:text-[#B58A35]"
          >
            Explore Collection
            <ArrowRight size={17} />
          </button>
        </div>

        {/* Books Grid */}
        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {featuredBooks.map((book) => (
            <article
              key={book.title}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#142B45]/10"
            >
              {/* Book Cover */}
              <div className="flex h-64 items-center justify-center overflow-hidden bg-[#E9EDF2] p-6">
                <img
                  src={book.image}
                  alt={`${book.title} book cover`}
                  loading="lazy"
                  className="h-full max-w-full object-contain shadow-lg transition duration-500 group-hover:scale-105"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                    event.currentTarget.parentElement.classList.add(
                      "book-cover-fallback"
                    );
                  }}
                />

                <BookOpen
                  size={38}
                  className="hidden text-[#142B45]/40"
                />
              </div>

              {/* Book Details */}
              <div className="p-5">
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#B58A35]">
                  {book.category}
                </span>

                <h3 className="mt-3 line-clamp-2 min-h-12 text-lg font-semibold leading-6 text-[#142B45]">
                  {book.title}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  By {book.author}
                </p>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#142B45]">
                    Library Collection
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Sample books for design preview. Actual library inventory will be
          connected later.
        </p>
      </div>
    </section>
  );
}
