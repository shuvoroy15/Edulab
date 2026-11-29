
import React from "react";
import {
  UserPlus,
  Search,
  ClipboardList,
  BookOpenCheck,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create Your Account",
    description:
      "Register as a student and access your personal library account.",
  },
  {
    number: "02",
    icon: Search,
    title: "Discover Books",
    description:
      "Search for books by title, author, or academic subject.",
  },
  {
    number: "03",
    icon: ClipboardList,
    title: "Request a Book",
    description:
      "Submit a book request and follow its status through your account.",
  },
  {
    number: "04",
    icon: BookOpenCheck,
    title: "Start Learning",
    description:
      "Collect your approved book and make the most of your learning journey.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white px-6 py-24 md:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58A35]">
            Simple & Convenient
          </span>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#142B45] sm:text-4xl">
            How EDULAB works.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base">
            Getting started with your university library is simple.
            Follow these four steps to begin your journey.
          </p>
        </div>

        <div className="relative mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="relative">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#142B45] text-[#D6A84F] shadow-lg shadow-[#142B45]/10">
                  <Icon size={27} />

                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#D6A84F] text-[10px] font-bold text-[#142B45]">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 text-lg font-semibold text-[#142B45]">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-7 text-gray-500">
                  {step.description}
                </p>

                {index !== steps.length - 1 && (
                  <div className="absolute right-0 top-8 hidden -translate-y-1/2 translate-x-1/2 text-[#D6A84F]/70 lg:block">
                    <ArrowRight size={22} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
