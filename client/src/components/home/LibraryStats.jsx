
import React from "react";
import {
  BookOpen,
  GraduationCap,
  LibraryBig,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Book Collection",
    description: "Explore academic books and learning resources.",
  },
  {
    icon: GraduationCap,
    title: "Student Focused",
    description: "Designed to support your university journey.",
  },
  {
    icon: LibraryBig,
    title: "Easy Access",
    description: "Discover and request books conveniently.",
  },
  {
    icon: ShieldCheck,
    title: "Secure System",
    description: "A reliable platform for library management.",
  },
];

export default function LibraryStats() {
  return (
    <section className="bg-white px-6 py-16 md:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-gray-100 bg-[#F7F8FA] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#D6A84F]/40 hover:shadow-lg hover:shadow-[#142B45]/5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#142B45] text-[#D6A84F] transition group-hover:bg-[#D6A84F] group-hover:text-[#142B45]">
                  <Icon size={23} />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-[#142B45]">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
