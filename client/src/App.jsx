import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { UserCircle } from "lucide-react";

import Home from "./pages/Home.jsx";
import SmoothScroll from "./components/home/SmoothScroll.jsx";
import { API_ORIGIN, getCurrentUser } from "./services/api";

const AuthPage = lazy(() => import("./pages/AuthPage.jsx"));
const ProfileEditModal = lazy(() => import("./pages/ProfileEditModal.jsx"));

// Profile Photo URL
const getPhotoUrl = (photo) => {
  if (!photo) return null;

  if (photo.startsWith("http")) {
    return photo;
  }

  return `${API_ORIGIN}${photo}`;
};

function ProfileAvatar({ user, size = "normal" }) {
  const [imageError, setImageError] = useState(false);
  const photoUrl = getPhotoUrl(user?.profilePhoto);

  const sizeClasses = {
    small: "h-8 w-8",
    normal: "h-10 w-10",
    large: "h-14 w-14",
  };

  const avatarSize = sizeClasses[size] || sizeClasses.normal;

  if (photoUrl && !imageError) {
    return (
      <img
        src={photoUrl}
        alt="Profile"
        className={`${avatarSize} rounded-full border border-white/20 object-cover`}
        onError={() => setImageError(true)}
      />
    );
  }

  return (
    <UserCircle
      className={`${avatarSize} text-gray-400`}
      strokeWidth={1.5}
    />
  );
}

export default function App() {
  // Authentication States
  const [showAuth, setShowAuth] = useState(() =>
    ["/verify-email", "/reset-password"].includes(
      window.location.pathname
    )
  );
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Header States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Profile Photo States
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Logout State
  const [loggingOut, setLoggingOut] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  // Refs
  const profileMenuRef = useRef(null);
  const photoInputRef = useRef(null);

  // Restore User Session
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const response = await getCurrentUser();

        if (active && response?.user) {
          setUser(response.user);
        }
      } catch (error) {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Close Profile Menu When Clicking Outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Open Authentication Popup
  const openAuth = () => {
    setShowAuth(true);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  };

  // Close Authentication Popup
  const closeAuth = () => {
    if (
      ["/verify-email", "/reset-password"].includes(
        window.location.pathname
      )
    ) {
      window.history.replaceState({}, document.title, "/");
    }

    setShowAuth(false);
  };

  // Handle Successful Login
  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setShowAuth(false);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  };

  // Handle Profile Photo Upload
  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Profile photo must be smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("profilePhoto", file);

    try {
      setUploadingPhoto(true);

      const response = await api.request(
        "/auth/profile/photo",
        {
          method: "PATCH",
          body: formData,
        }
      );

      const updatedUser =
        response?.user || response?.data?.user;

      if (updatedUser) {
        setUser(updatedUser);
      }

      setProfileMenuOpen(false);

      alert("Profile photo updated successfully.");
    } catch (error) {
      alert(
        error?.message ||
          "Unable to upload profile photo. Please try again."
      );
    } finally {
      setUploadingPhoto(false);
      event.target.value = "";
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await api.request("/auth/logout", {
        method: "POST",
      });

      setUser(null);
      setShowAuth(false);
      setMobileMenuOpen(false);
      setProfileMenuOpen(false);
    } catch (error) {
      alert(
        error?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  // Homepage with the authentication popup on top
  return (
    <>
      <SmoothScroll />

      <Home
        user={user}
        checkingSession={checkingSession}
        profileMenuRef={profileMenuRef}
        profileMenuOpen={profileMenuOpen}
        setProfileMenuOpen={setProfileMenuOpen}
        ProfileAvatar={ProfileAvatar}
        photoInputRef={photoInputRef}
        handlePhotoUpload={handlePhotoUpload}
        uploadingPhoto={uploadingPhoto}
        handleLogout={handleLogout}
        loggingOut={loggingOut}
        openAuth={openAuth}
        onEditProfile={() => {
          setProfileMenuOpen(false);
          setMobileMenuOpen(false);
          setEditingProfile(true);
        }}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      {showAuth && (
        <Suspense fallback={null}>
          <AuthPage onBack={closeAuth} onLogin={handleLogin} />
        </Suspense>
      )}

      {editingProfile && user && (
        <Suspense fallback={null}>
          <ProfileEditModal
            user={user}
            onClose={() => setEditingProfile(false)}
            onUpdated={(updatedUser) => {
              setUser(updatedUser);
              setEditingProfile(false);
            }}
          />
        </Suspense>
      )}
    </>
  );
}