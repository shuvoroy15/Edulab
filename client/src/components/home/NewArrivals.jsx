
import React from "react";
import { ArrowRight, BookOpen, CalendarDays } from "lucide-react";

const newBooks = [
  {
    title: "Atomic Habits",
    author: "James Clear",
    category: "PERSONAL DEVELOPMENT",
    year: "2018",
    image: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    category: "PRODUCTIVITY",
    year: "2016",
    image: "https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg",
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    category: "FINANCE",
    year: "2020",
    image: "https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg",
  },
];

export default function NewArrivals() {
  return (
    <section className="bg-[#F7F8FA] px-6 py-20 md:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58A35]">
              Fresh From The Library
            </span>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#142B45] sm:text-4xl">
              New arrivals.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500">
              Take a look at some of the latest additions to our sample
              collection.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 text-sm font-medium text-gray-500">
            <CalendarDays size={17} className="text-[#B58A35]" />
            Recently Added
          </span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {newBooks.map((book) => (
            <article
              key={book.title}
              className="group flex gap-5 rounded-2xl border border-gray-100 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#142B45]/5"
            >
              <div className="flex h-40 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#E9EDF2] p-2">
                <img
                  src={book.image}
                  alt={`${book.title} book cover`}
                  loading="lazy"
                  className="h-full w-full object-contain shadow-md transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-center">
                <span className="text-[10px] font-bold tracking-[0.13em] text-[#B58A35]">
                  {book.category}
                </span>

                <h3 className="mt-3 text-lg font-semibold leading-6 text-[#142B45]">
                  {book.title}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  By {book.author}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                  <span className="text-xs text-gray-400">
                    {book.year}
                  </span>

                  <BookOpen
                    size={17}
                    className="text-[#D6A84F] transition group-hover:translate-x-1"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() =>
              document.getElementById("discover")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="inline-flex items-center gap-2 rounded-xl border border-[#142B45]/15 bg-white px-6 py-3 text-sm font-semibold text-[#142B45] transition hover:border-[#D6A84F] hover:bg-[#142B45] hover:text-white"
          >
            Explore Books
            <ArrowRight size={17} />
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-gray-400">
          Sample book data for design preview. Actual new arrivals will be
          loaded from the library database.
        </p>
      </div>
    </section>
  );
}
