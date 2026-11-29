
import React from "react";
import {
  BookOpen,
  ArrowUpRight,
  GraduationCap,
  Mail,
  MapPin,
} from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0D2035] px-6 pb-8 pt-16 text-white md:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <a href="#" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A84F] text-[#142B45]">
                <BookOpen size={25} />
              </div>

              <span className="text-2xl font-bold tracking-tight">
                edulab<span className="text-[#D6A84F]">.</span>
              </span>
            </a>

            <p className="mt-6 max-w-md text-sm leading-7 text-white/55">
              A smarter university library experience. Discover books,
              explore knowledge, and make every learning opportunity count.
            </p>

            <div className="mt-6 flex items-center gap-3 text-sm text-white/60">
              <GraduationCap size={19} className="text-[#D6A84F]" />
              University Library Management System
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D6A84F]">
              Quick Links
            </h3>

            <ul className="mt-6 space-y-4 text-sm text-white/60">
              <li>
                <a href="#discover" className="transition hover:text-white">
                  Discover Books
                </a>
              </li>

              <li>
                <a href="#categories" className="transition hover:text-white">
                  Categories
                </a>
              </li>

              <li>
                <a href="#about" className="transition hover:text-white">
                  About EDULAB
                </a>
              </li>

              <li>
                <a href="#" className="transition hover:text-white">
                  Student Login
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D6A84F]">
              Get In Touch
            </h3>

            <ul className="mt-6 space-y-5 text-sm text-white/60">
              <li className="flex items-start gap-3">
                <Mail size={18} className="mt-0.5 shrink-0 text-[#D6A84F]" />
                <span>University Library Support</span>
              </li>

              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#D6A84F]" />
                <span>University Campus</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-5 pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-white/40">
            © {currentYear} EDULAB. All rights reserved.
          </p>

          <a
            href="#"
            className="inline-flex items-center gap-2 text-xs text-white/50 transition hover:text-[#D6A84F]"
          >
            Back to top
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}
