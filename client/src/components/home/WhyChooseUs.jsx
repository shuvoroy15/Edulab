
import React from "react";
import {
  ShieldCheck,
  Clock3,
  Search,
  GraduationCap,
  BookOpen,
  Laptop,
} from "lucide-react";

const benefits = [
  {
    icon: Search,
    title: "Easy Book Discovery",
    description:
      "Find books and learning resources through a simple and organized search experience.",
  },
  {
    icon: Clock3,
    title: "Save Valuable Time",
    description:
      "Explore library resources and manage book requests without unnecessary hassle.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Reliable",
    description:
      "A secure platform designed to make library access and account management dependable.",
  },
  {
    icon: GraduationCap,
    title: "Built for Students",
    description:
      "Designed around the academic needs of university students and learners.",
  },
  {
    icon: BookOpen,
    title: "Organized Collection",
    description:
      "Explore academic resources through structured categories and book collections.",
  },
  {
    icon: Laptop,
    title: "Convenient Access",
    description:
      "Enjoy a clean and responsive experience across desktop, tablet, and mobile devices.",
  },
];

export default function WhyChooseUs() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#142B45] px-6 py-24 md:px-10 lg:px-12"
    >
      <div className="absolute -right-32 top-0 h-80 w-80 rounded-full bg-[#D6A84F]/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A84F]">
            The EDULAB Advantage
          </span>

          <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            A smarter way to
            <span className="block text-[#D6A84F]">
              discover knowledge.
            </span>
          </h2>

          <p className="mt-5 text-sm leading-8 text-white/65 sm:text-base">
            EDULAB brings essential library experiences together in one
            convenient platform, helping students discover resources and
            stay focused on learning.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div key={benefit.title} className="flex gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D6A84F]/30 bg-[#D6A84F]/10 text-[#D6A84F]">
                  <Icon size={23} />
                </div>

                <div>
                  <h3 className="text-base font-semibold text-white">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-white/55">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
