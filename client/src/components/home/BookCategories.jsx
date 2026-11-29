
import React from "react";
import {
  Code2,
  BriefcaseBusiness,
  Brain,
  Palette,
  FlaskConical,
  Calculator,
  ArrowUpRight,
} from "lucide-react";

const categories = [
  {
    name: "Computer Science",
    description: "Programming, software and technology",
    icon: Code2,
  },
  {
    name: "Business & Management",
    description: "Business, leadership and entrepreneurship",
    icon: BriefcaseBusiness,
  },
  {
    name: "Psychology",
    description: "Human behavior and mental processes",
    icon: Brain,
  },
  {
    name: "Arts & Design",
    description: "Creativity, design and visual arts",
    icon: Palette,
  },
  {
    name: "Science",
    description: "Scientific knowledge and discovery",
    icon: FlaskConical,
  },
  {
    name: "Mathematics",
    description: "Mathematical concepts and problem solving",
    icon: Calculator,
  },
];

export default function BookCategories() {
  return (
    <section
      id="categories"
      className="bg-white px-6 py-20 md:px-10 lg:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58A35]">
            Explore By Subject
          </span>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#142B45] sm:text-4xl">
            Browse by categories.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base">
            Discover books across different academic subjects and find
            resources that match your interests.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                key={category.name}
                type="button"
                onClick={() =>
                  console.log("Selected category:", category.name)
                }
                className="group flex items-center gap-5 rounded-2xl border border-gray-100 bg-[#F7F8FA] p-6 text-left transition duration-300 hover:-translate-y-1 hover:border-[#D6A84F]/40 hover:bg-white hover:shadow-lg hover:shadow-[#142B45]/5"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#142B45] text-[#D6A84F] transition group-hover:bg-[#D6A84F] group-hover:text-[#142B45]">
                  <Icon size={25} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-[#142B45]">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-gray-500">
                    {category.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={19}
                  className="shrink-0 text-gray-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#B58A35]"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
