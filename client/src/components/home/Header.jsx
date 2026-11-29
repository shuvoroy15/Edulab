import React from "react";

import {
  ArrowRight,
  BookOpen,
  Menu,
  X,
  LogOut,
  UserCircle,
  Camera,
  ChevronDown,
  Loader2,
} from "lucide-react";

export default function Header({
  user,
  checkingSession,
  profileMenuRef,
  profileMenuOpen,
  setProfileMenuOpen,
  ProfileAvatar,
  photoInputRef,
  handlePhotoUpload,
  uploadingPhoto,
  handleLogout,
  loggingOut,
  openAuth,
  mobileMenuOpen,
  setMobileMenuOpen,
}) {
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="absolute z-20 w-full border-b border-white/15 text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

        {/* LOGO */}
        <a className="flex items-center gap-3" href="#top">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#D6A84F] text-[#142B45]">
            <BookOpen size={22} />
          </span>

          <span className="font-display text-2xl font-extrabold tracking-tight">
            edulab<span className="text-[#D6A84F]">.</span>
          </span>
        </a>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-9 text-sm font-medium text-white/85 md:flex">
          <a href="#discover" className="hover:text-[#D6A84F]">
            Discover
          </a>

          <a href="#discover" className="hover:text-[#D6A84F]">
            Collections
          </a>

          <a href="#about" className="hover:text-[#D6A84F]">
            About
          </a>
        </nav>

        {/* DESKTOP AUTH / PROFILE */}
        <div className="hidden items-center gap-3 md:flex">
          {checkingSession ? (
            <Loader2 className="animate-spin text-[#D6A84F]" size={21} />
          ) : user ? (
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-3 rounded-full border border-white/20 bg-white/10 py-1.5 pl-2 pr-4 transition hover:bg-white/15"
              >
                <ProfileAvatar size="small" />

                <span className="max-w-[140px] truncate text-sm font-semibold">
                  {user.fullName || user.name || "Student"}
                </span>

                <ChevronDown
                  size={16}
                  className={`transition-transform ${
                    profileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-full mt-3 w-72 overflow-hidden rounded-2xl border border-gray-100 bg-white text-[#202938] shadow-2xl">

                  <div className="border-b border-gray-100 bg-[#F7F8FA] p-5">
                    <div className="flex items-center gap-3">
                      <ProfileAvatar />

                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#142B45]">
                          {user.fullName || user.name || "Student"}
                        </p>

                        <p className="truncate text-xs text-gray-500">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handlePhotoUpload}
                    />

                    <button
                      onClick={() => photoInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#142B45] transition hover:bg-[#F7F8FA] disabled:opacity-50"
                    >
                      {uploadingPhoto ? (
                        <Loader2 size={18} className="animate-spin text-[#A47B31]" />
                      ) : (
                        <Camera size={18} className="text-[#A47B31]" />
                      )}

                      {uploadingPhoto
                        ? "Uploading photo..."
                        : "Change profile photo"}
                    </button>

                    <button
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <LogOut size={18} />
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={openAuth}
                className="rounded-full px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10"
              >
                Log in
              </button>

              <button
                onClick={openAuth}
                className="rounded-full bg-[#D6A84F] px-5 py-2.5 text-sm font-bold text-[#142B45] transition hover:bg-[#e5bd70]"
              >
                Student access
                <ArrowRight className="ml-2 inline" size={16} />
              </button>
            </>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          className="text-white md:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#142B45] px-6 py-6 shadow-xl md:hidden">
          <nav className="flex flex-col gap-5 text-sm font-medium text-white/85">

            <a href="#discover" onClick={closeMobileMenu}>
              Discover
            </a>

            <a href="#discover" onClick={closeMobileMenu}>
              Collections
            </a>

            <a href="#about" onClick={closeMobileMenu}>
              About
            </a>

            <div className="border-t border-white/15 pt-5">
              {checkingSession ? (
                <Loader2 className="animate-spin text-[#D6A84F]" size={22} />
              ) : user ? (
                <div className="space-y-4">

                  <div className="flex items-center gap-3">
                    <ProfileAvatar />

                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">
                        {user.fullName || user.name || "Student"}
                      </p>

                      <p className="truncate text-xs text-white/55">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    id="mobile-profile-photo"
                    onChange={handlePhotoUpload}
                  />

                  <button
                    onClick={() =>
                      document.getElementById("mobile-profile-photo")?.click()
                    }
                    disabled={uploadingPhoto}
                    className="w-full rounded-full border border-white/30 px-5 py-3 text-left font-semibold disabled:opacity-50"
                  >
                    <Camera size={17} className="mr-2 inline" />
                    {uploadingPhoto ? "Uploading photo..." : "Change profile photo"}
                  </button>

                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full rounded-full border border-white/30 px-5 py-3 text-left font-semibold disabled:opacity-50"
                  >
                    <LogOut size={16} className="mr-2 inline" />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <button
                    onClick={openAuth}
                    className="rounded-full border border-white/30 px-5 py-3 text-left font-semibold"
                  >
                    Log in
                  </button>

                  <button
                    onClick={openAuth}
                    className="rounded-full bg-[#D6A84F] px-5 py-3 text-left font-bold text-[#142B45]"
                  >
                    Student access
                    <ArrowRight className="ml-2 inline" size={16} />
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
