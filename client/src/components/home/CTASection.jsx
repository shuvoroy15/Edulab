
import React from "react";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";

export default function CTASection({ onGetStarted }) {
  return (
    <section className="bg-[#F7F8FA] px-6 py-20 md:px-10 lg:px-12">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#142B45] px-7 py-16 sm:px-12 lg:px-16">
        {/* Background Decorations */}
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-20 h-56 w-56 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-[#D6A84F]/10 blur-3xl" />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D6A84F]/30 bg-[#D6A84F]/10 px-4 py-2 text-xs font-semibold text-[#D6A84F]">
              <GraduationCap size={16} />
              Your Learning Journey Starts Here
            </div>

            <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Ready to explore a world of knowledge?
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-8 text-white/65 sm:text-base">
              Join EDULAB and discover a smarter, more convenient way to
              explore your university library resources.
            </p>

            <button
              type="button"
              onClick={onGetStarted}
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#D6A84F] px-7 py-4 text-sm font-bold text-[#142B45] transition hover:bg-[#E5BD70]"
            >
              Get Started
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="hidden h-48 w-48 items-center justify-center rounded-full border border-[#D6A84F]/30 bg-white/5 lg:flex">
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-[#D6A84F]/10">
              <BookOpen size={65} className="text-[#D6A84F]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
