import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Mail,
  LockKeyhole,
  User,
  Hash,
  Phone,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  ImagePlus,
  X,
} from "lucide-react";

import api from "../services/api";

const createEmptyForm = () => ({
  fullName: "",
  email: "",
  studentId: "",
  semester: "",
  phone: "",
  password: "",
  newPassword: "",
  confirmPassword: "",
});

const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = [
  "bg-red-400",
  "bg-red-400",
  "bg-amber-400",
  "bg-emerald-400",
  "bg-emerald-500",
];

const getStrength = (value) => {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return score;
};

/* AuthPage is now a popup: render it ON TOP of <Home />, do not replace Home.
   Closing (X, Esc, click outside) calls onBack. */
export default function AuthPage({ onBack, onLogin }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const [verificationEmail, setVerificationEmail] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("pending");

  const [resetToken, setResetToken] = useState("");
  const verificationStarted = useRef(false);

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const [form, setForm] = useState(createEmptyForm);

  const [cooldown, setCooldown] = useState(0);
  const [unlocked, setUnlocked] = useState({});
  const dialogRef = useRef(null);
  const channelRef = useRef(null);
  const modeRef = useRef("login");

  // ======================================
  // FORM HELPERS
  // ======================================

  const updateField = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
  };

  const changeMode = (nextMode) => {
    setForm(createEmptyForm());
    setVerificationEmail("");
    setMode(nextMode);
    setMessage(null);
    setShowPassword(false);
  };

  // ======================================
  // POPUP BEHAVIOUR: scroll lock, Esc, focus
  // ======================================

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        onBack?.();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const items = dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]):not([type="file"]), [tabindex]:not([tabindex="-1"])'
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);

  // ======================================
  // CROSS-TAB SYNC
  // A link opened from an email always lands in a new tab. The new tab tells
  // the original tab when verification / password reset is done, so the
  // original tab updates itself and the user can carry on there.
  // ======================================

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return undefined;

    const channel = new BroadcastChannel("edulab-auth");
    channelRef.current = channel;

    channel.onmessage = (event) => {
      const type = event.data?.type;

      if (type === "email-verified" && modeRef.current === "verify") {
        setVerificationStatus("verified");
        setMessage({
          type: "success",
          text: "Email verified successfully. You can now log in.",
        });
      }

      if (type === "password-reset" && modeRef.current === "forgot") {
        changeMode("login");
        setMessage({
          type: "success",
          text: "Password reset successful. Please log in.",
        });
      }
    };

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, []);

  // Fields start read-only so the browser cannot auto-fill saved logins.
  // They unlock the moment the user focuses them.
  useEffect(() => {
    setUnlocked({});
  }, [mode]);

  const unlockField = (name) =>
    setUnlocked((previous) => (previous[name] ? previous : { ...previous, [name]: true }));

  // focus the first field whenever the form changes
  useEffect(() => {
    const id = setTimeout(() => {
      dialogRef.current
        ?.querySelector('input:not([type="file"]):not([type="hidden"])')
        ?.focus();
    }, 120);
    return () => clearTimeout(id);
  }, [mode]);

  // ======================================
  // PROFILE PHOTO PREVIEW
  // ======================================

  useEffect(() => {
    if (!profilePhoto) {
      setPhotoPreview("");
      return;
    }

    const preview = URL.createObjectURL(profilePhoto);
    setPhotoPreview(preview);

    return () => {
      URL.revokeObjectURL(preview);
    };
  }, [profilePhoto]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showMessage("error", "Please select a JPG, PNG or WebP image.");

      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showMessage("error", "Profile photo must not exceed 2 MB.");

      e.target.value = "";
      return;
    }

    setProfilePhoto(file);
    setMessage(null);
  };

  const removePhoto = () => {
    setProfilePhoto(null);

    const input = document.getElementById("profilePhoto");

    if (input) {
      input.value = "";
    }
  };

  // ======================================
  // EMAIL VERIFICATION
  // ======================================

  const handleVerify = async (token) => {
    if (!token) {
      setVerificationStatus("error");

      showMessage(
        "error",
        "Invalid or missing verification link. Please request a new email."
      );

      return;
    }

    try {
      setLoading(true);
      setVerificationStatus("verifying");
      setMessage(null);

      const data = await api.post("/auth/verify-email", {
        token,
      });

      setVerificationStatus("verified");
      channelRef.current?.postMessage({ type: "email-verified" });
      window.history.replaceState({}, document.title, "/");

      showMessage(
        "success",
        data.message || "Email verified successfully. You can now log in."
      );
    } catch (error) {
      setVerificationStatus("error");

      showMessage("error", error.message || "Email verification failed.");
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // AUTOMATIC EMAIL VERIFICATION
  // ======================================

  useEffect(() => {
    const currentPath = window.location.pathname;
    const params = new URLSearchParams(window.location.search);

    if (currentPath === "/verify-email") {
      if (verificationStarted.current) {
        return;
      }

      verificationStarted.current = true;
      const token = params.get("token");
      setMode("verify");

      if (!token) {
        setVerificationStatus("error");
        showMessage("error", "Verification link is missing or invalid.");
        return;
      }

      window.history.replaceState({}, document.title, currentPath);
      handleVerify(token);
      return;
    }

    if (currentPath === "/reset-password") {
      setMode("reset");
      const token = params.get("token");

      if (token) {
        setResetToken(token);
        window.history.replaceState({}, document.title, "/");
      } else {
        showMessage(
          "error",
          "Password reset link is missing its token. Request a new reset email."
        );
      }
    }
  }, []);

  // ======================================
  // RESEND COOLDOWN (UI only)
  // ======================================

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  // ======================================
  // RESEND VERIFICATION EMAIL
  // ======================================

  const handleResendVerification = async () => {
    if (!verificationEmail) {
      showMessage(
        "error",
        "Email address not found. Please enter your registered email."
      );

      return;
    }

    try {
      setLoading(true);
      setMessage(null);

      const data = await api.post("/auth/resend-verification", {
        email: verificationEmail,
      });

      showMessage(
        "success",
        data.message || "Please check your email for the verification link."
      );
      setCooldown(30);
    } catch (error) {
      showMessage(
        "error",
        error.message || "Unable to resend verification email."
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // REGISTRATION
  // ======================================

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (form.password !== form.confirmPassword) {
      return showMessage("error", "Passwords do not match.");
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("fullName", form.fullName);
      formData.append("email", form.email);
      formData.append("studentId", form.studentId);
      formData.append("semester", form.semester);
      formData.append("phone", form.phone);
      formData.append("password", form.password);

      if (profilePhoto) {
        formData.append("profilePhoto", profilePhoto);
      }

      await api.post("/auth/register", formData);

      setVerificationEmail(form.email.trim().toLowerCase());

      setVerificationStatus("pending");
      setMode("verify");
      setMessage(null);

      setProfilePhoto(null);

      setForm(createEmptyForm());
    } catch (error) {
      if (error.data?.accountCreated) {
        setVerificationEmail(form.email.trim().toLowerCase());
        setForm(createEmptyForm());
        setVerificationStatus("pending");
        setMode("verify");
        showMessage("error", error.message);
        return;
      }

      showMessage("error", error.message || "Registration failed.");
    } finally {
      setForm((previous) => ({
        ...previous,
        password: "",
        confirmPassword: "",
      }));
      setLoading(false);
    }
  };

  // ======================================
  // LOGIN
  // ======================================

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage(null);

    try {
      setLoading(true);

      await api.post("/auth/login", {
        email: form.email,
        password: form.password,
      });

      const session = await api.get("/auth/me");

      if (session.authenticated && session.user) {
        showMessage("success", "Login successful.");

        onLogin?.(session.user);
      } else {
        showMessage("error", "Unable to verify your session.");
      }
    } catch (error) {
      if (
        error.status === 403 &&
        error.message === "Please verify your email before logging in."
      ) {
        setVerificationEmail(form.email.trim().toLowerCase());
        setForm(createEmptyForm());
        setVerificationStatus("error");
        setMode("verify");
      }

      showMessage("error", error.message || "Login failed.");
    } finally {
      setForm((previous) => ({
        ...previous,
        password: "",
      }));
      setLoading(false);
    }
  };

  // ======================================
  // FORGOT PASSWORD
  // ======================================

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setMessage(null);

    try {
      setLoading(true);

      const data = await api.post("/auth/forgot-password", {
        email: form.email,
      });

      showMessage(
        "success",
        data.message ||
          "If an account exists with this email, password reset instructions will be sent."
      );
    } catch (error) {
      showMessage("error", error.message || "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // RESET PASSWORD
  // ======================================

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (form.newPassword !== form.confirmPassword) {
      return showMessage("error", "Passwords do not match.");
    }

    if (!/^[a-f0-9]{64}$/i.test(resetToken)) {
      return showMessage(
        "error",
        "This reset link is invalid or missing its token. Request a new reset email."
      );
    }

    try {
      setLoading(true);

      const data = await api.post("/auth/reset-password", {
        token: resetToken,
        newPassword: form.newPassword,
      });

      const successMessage =
        data.message || "Password reset successful. Please log in.";

      showMessage("success", successMessage);
      channelRef.current?.postMessage({ type: "password-reset" });

      setForm((previous) => ({
        ...previous,
        password: "",
        newPassword: "",
        confirmPassword: "",
      }));
      setResetToken("");

      window.history.replaceState({}, document.title, "/");

      setTimeout(() => {
        setVerificationEmail("");
        setMode("login");
        setShowPassword(false);
        setMessage({
          type: "success",
          text: successMessage,
        });
      }, 1200);
    } catch (error) {
      showMessage("error", error.message || "Password reset failed.");
    } finally {
      setForm((previous) => ({
        ...previous,
        newPassword: "",
        confirmPassword: "",
      }));
      setLoading(false);
    }
  };

  // ======================================
  // STYLES
  // ======================================

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3.5 pl-11 pr-4 text-sm text-[#142B45] outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#D6A84F] focus:bg-white focus:ring-4 focus:ring-[#D6A84F]/15";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  // ======================================
  // NORMAL INPUT
  // ======================================

  const renderInput = (
    name,
    label,
    placeholder,
    Icon,
    type = "text",
    required = true
  ) => (
    <div>
      <label className={labelClass} htmlFor={name}>
        {label}
        {!required && (
          <span className="ml-2 font-normal text-slate-400">(Optional)</span>
        )}
      </label>

      <div className="group relative">
        <Icon
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-[#B88B38]"
        />

        <input
          id={name}
          name={name}
          type={type}
          value={form[name]}
          onChange={updateField}
          placeholder={placeholder}
          required={required}
          className={inputClass}
          autoComplete="off"
          readOnly={!unlocked[name]}
          onFocus={() => unlockField(name)}
        />
      </div>
    </div>
  );

  // ======================================
  // PASSWORD INPUT
  // ======================================

  const renderPassword = (name, label, placeholder, options = {}) => {
    const { showStrength = false, matchWith } = options;
    const canRevealPassword = mode !== "reset";
    const value = form[name];
    const strength = getStrength(value);

    return (
      <div>
        <label className={labelClass} htmlFor={name}>
          {label}
        </label>

        <div className="group relative">
          <LockKeyhole
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-[#B88B38]"
          />

          <input
            id={name}
            name={name}
            type={canRevealPassword && showPassword ? "text" : "password"}
            value={value}
            onChange={updateField}
            placeholder={placeholder}
            required
            minLength={8}
            maxLength={72}
            className={`${inputClass} pr-12`}
            autoComplete="new-password"
            readOnly={!unlocked[name]}
            onFocus={() => unlockField(name)}
          />

          {canRevealPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[#142B45]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>

        {showStrength && value && (
          <div className="mt-2.5">
            <div className="flex gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                    strength >= i ? STRENGTH_COLORS[strength] : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Password strength:{" "}
              <span className="font-semibold text-[#142B45]">
                {STRENGTH_LABELS[strength]}
              </span>
            </p>
          </div>
        )}

        {matchWith !== undefined && value && (
          <p
            className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
              value === matchWith ? "text-emerald-600" : "text-red-500"
            }`}
          >
            {value === matchWith ? (
              <CheckCircle2 size={14} />
            ) : (
              <AlertCircle size={14} />
            )}
            {value === matchWith ? "Passwords match" : "Passwords do not match yet"}
          </p>
        )}
      </div>
    );
  };

  // ======================================
  // PROFILE PHOTO UPLOAD UI
  // ======================================

  const renderProfilePhoto = () => (
    <div>
      <label className={labelClass}>
        Profile Photo
        <span className="ml-2 font-normal text-slate-400">(Optional)</span>
      </label>

      <div className="flex items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-3.5 transition-colors hover:border-[#D6A84F]/60">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#142B45] shadow-md">
          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Profile photo preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <User size={26} className="text-[#D6A84F]" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#142B45]">
            {profilePhoto ? "Photo selected" : "Upload your photo"}
          </p>

          <p className="mt-0.5 text-xs leading-5 text-slate-500">
            JPG, PNG or WebP, up to 2 MB.
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <label
              htmlFor="profilePhoto"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#142B45] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#1d3b5d]"
            >
              <ImagePlus size={14} />
              {profilePhoto ? "Change" : "Choose Photo"}
            </label>

            {profilePhoto && (
              <button
                type="button"
                onClick={removePhoto}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                <X size={13} />
                Remove
              </button>
            )}
          </div>

          {profilePhoto && (
            <p className="mt-1.5 max-w-full truncate text-xs text-slate-400">
              {profilePhoto.name}
            </p>
          )}
        </div>
      </div>

      <input
        id="profilePhoto"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handlePhotoChange}
        className="hidden"
      />
    </div>
  );

  // ======================================
  // SUBMIT BUTTON
  // ======================================

  const submitButton = (text) => (
    <button
      type="submit"
      disabled={loading}
      className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#142B45] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-[#142B45]/20 transition duration-300 hover:-translate-y-0.5 hover:bg-[#1d3b5d] hover:shadow-xl hover:shadow-[#142B45]/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D6A84F]/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-[300%] motion-reduce:hidden"
      />
      {loading ? (
        <>
          <Loader2 size={18} className="relative animate-spin" />
          <span className="relative">Please wait...</span>
        </>
      ) : (
        <>
          <span className="relative">{text}</span>
          <ArrowRight
            size={18}
            className="relative text-[#D6A84F] transition-transform duration-300 group-hover:translate-x-1"
          />
        </>
      )}
    </button>
  );

  const backToLogin = (
    <button
      type="button"
      onClick={() => changeMode("login")}
      className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#142B45]"
    >
      <ArrowLeft size={16} />
      Back to Login
    </button>
  );

  // ======================================
  // EMAIL VERIFICATION UI
  // ======================================

  const renderVerification = () => {
    return (
      <div className="space-y-5">
        {verificationStatus === "pending" && (
          <>
            <div className="rounded-2xl border border-[#D6A84F]/25 bg-[#D6A84F]/[0.07] p-6 text-center">
              <div className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#D6A84F]/25 motion-reduce:hidden" />
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#B88B38] shadow-sm">
                  <Mail size={30} />
                </span>
              </div>

              <h3 className="font-display text-xl font-extrabold text-[#142B45]">
                Check Your Email
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                We've sent a verification link to:
              </p>

              <p className="mt-2 break-all font-bold text-[#142B45]">
                {verificationEmail}
              </p>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                Please open your inbox and click the verification link to
                activate your EDULAB account.
              </p>
            </div>

            <div className="text-center text-xs leading-5 text-slate-400">
              Didn't receive the email? Check your spam folder or request
              another verification email.
            </div>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={loading || cooldown > 0}
              className="w-full rounded-xl border border-[#D6A84F] px-5 py-3.5 font-bold text-[#96702D] transition hover:bg-[#D6A84F]/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : cooldown > 0
                ? `Resend available in ${cooldown}s`
                : "Resend Verification Email"}
            </button>
          </>
        )}

        {verificationStatus === "verifying" && (
          <div className="py-10 text-center">
            <Loader2
              size={46}
              className="mx-auto animate-spin text-[#B88B38]"
            />

            <h3 className="mt-5 font-display text-xl font-bold text-[#142B45]">
              Verifying Your Email
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Please wait while we verify your account.
            </p>
          </div>
        )}

        {verificationStatus === "verified" && (
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
              <CheckCircle2 size={38} className="text-emerald-600" />
            </div>

            <h3 className="mt-5 font-display text-xl font-extrabold text-[#142B45]">
              Email Verified Successfully!
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Your EDULAB account is now verified. You can log in using your
              email and password.
            </p>

            <p className="mt-3 text-xs leading-5 text-slate-400">
              If EDULAB is still open in another tab, it has been updated
              too. You can close either tab.
            </p>

            <button
              type="button"
              onClick={() => {
                setVerificationStatus("pending");
                changeMode("login");
              }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#142B45] px-5 py-3.5 font-bold text-white transition hover:bg-[#1d3b5d]"
            >
              Continue to Login
              <ArrowRight size={18} className="text-[#D6A84F]" />
            </button>
          </div>
        )}

        {verificationStatus === "error" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
              <AlertCircle size={40} className="mx-auto text-red-500" />

              <h3 className="mt-4 font-display text-lg font-bold text-red-800">
                Verification Failed
              </h3>

              <p className="mt-2 text-sm leading-6 text-red-700">
                Your verification link may be invalid, expired, or already
                used.
              </p>
            </div>

            <div>
              <label className={labelClass} htmlFor="verificationEmail">
                Registered Email Address
              </label>

              <div className="group relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-[#B88B38]"
                />
                <input
                  id="verificationEmail"
                  type="email"
                  value={verificationEmail}
                  onChange={(e) => setVerificationEmail(e.target.value)}
                  placeholder="e.g. student@university.edu"
                  autoComplete="off"
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={loading || cooldown > 0}
              className="w-full rounded-xl bg-[#142B45] px-5 py-3.5 font-bold text-white transition hover:bg-[#1d3b5d] disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : cooldown > 0
                ? `Resend available in ${cooldown}s`
                : "Resend Verification Email"}
            </button>
          </div>
        )}

        {backToLogin}
      </div>
    );
  };

  // ======================================
  // AUTH FORMS
  // ======================================

  const renderForm = () => {
    if (mode === "login") {
      return (
        <form onSubmit={handleLogin} className="space-y-5">
          {renderInput(
            "email",
            "Email Address",
            "e.g. student@university.edu",
            Mail,
            "email"
          )}

          {renderPassword("password", "Password", "Enter your password")}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => changeMode("forgot")}
              className="text-sm font-semibold text-[#9A742C] transition hover:text-[#142B45] hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {submitButton("Sign In to Your Account")}

          <p className="text-center text-sm text-slate-500">
            Don't have a student account?{" "}
            <button
              type="button"
              onClick={() => changeMode("register")}
              className="font-bold text-[#9A742C] hover:underline"
            >
              Create Account
            </button>
          </p>
        </form>
      );
    }

    if (mode === "register") {
      return (
        <form onSubmit={handleRegister} className="space-y-4">
          {renderProfilePhoto()}

          {renderInput(
            "fullName",
            "Full Name",
            "e.g. Rahim Ahmed",
            User
          )}

          {renderInput(
            "email",
            "University Email",
            "e.g. student@university.edu",
            Mail,
            "email"
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {renderInput(
              "studentId",
              "Student ID",
              "e.g. 2024001",
              Hash,
              "text",
              false
            )}

            {renderInput(
              "semester",
              "Semester",
              "e.g. 1st Semester",
              GraduationCap,
              "text",
              false
            )}
          </div>

          {renderInput(
            "phone",
            "Phone Number",
            "e.g. 01712 345678",
            Phone,
            "tel",
            false
          )}

          {renderPassword("password", "Create Password", "Enter your password", {
            showStrength: true,
          })}

          {renderPassword(
            "confirmPassword",
            "Confirm Password",
            "Confirm your password",
            { matchWith: form.password }
          )}

          <p className="text-xs leading-5 text-slate-500">
            By creating an account, you agree to use EDULAB in accordance with
            your university's library policies.
          </p>

          {submitButton("Create Student Account")}

          <p className="text-center text-sm text-slate-500">
            Already registered?{" "}
            <button
              type="button"
              onClick={() => changeMode("login")}
              className="font-bold text-[#9A742C] hover:underline"
            >
              Sign In
            </button>
          </p>
        </form>
      );
    }

    if (mode === "verify") {
      return renderVerification();
    }

    if (mode === "forgot") {
      return (
        <form onSubmit={handleForgotPassword} className="space-y-5">
          {renderInput(
            "email",
            "Email Address",
            "e.g. student@university.edu",
            Mail,
            "email"
          )}

          <p className="text-sm leading-6 text-slate-500">
            Submit your registered email address to request a password reset.
          </p>

          {submitButton("Request Password Reset")}

          {backToLogin}
        </form>
      );
    }

    if (mode === "reset") {
      return (
        <form onSubmit={handleResetPassword} className="space-y-5">
          {renderPassword(
            "newPassword",
            "New Password",
            "Enter your new password",
            { showStrength: true }
          )}

          {renderPassword(
            "confirmPassword",
            "Confirm Password",
            "Confirm your new password",
            { matchWith: form.newPassword }
          )}

          {submitButton("Reset Password")}
        </form>
      );
    }

    return null;
  };

  // ======================================
  // PAGE TEXT
  // ======================================

  const pageTitle = {
    login: "Welcome Back",
    register: "Create Your Account",
    verify: "Verify Your Email",
    forgot: "Forgot Password?",
    reset: "Create New Password",
  };

  const pageDescription = {
    login: "Sign in to access your university library.",
    register: "Join EDULAB and explore your digital library.",
    verify:
      verificationStatus === "verified"
        ? "Your email address has been successfully verified."
        : "Complete your student account verification.",
    forgot: "We'll help you regain access to your account.",
    reset: "Choose a strong password for your account.",
  };

  const showSwitch = mode === "login" || mode === "register";

  const HeaderIcon =
    mode === "register"
      ? GraduationCap
      : mode === "verify"
      ? ShieldCheck
      : mode === "forgot" || mode === "reset"
      ? KeyRound
      : BookOpen;

  // ======================================
  // POPUP
  // ======================================

  return (
    <div
      className="au-backdrop fixed inset-0 z-[100] flex items-end justify-center bg-[#0A1828]/70 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onBack?.();
      }}
    >
      <style>{`
        @keyframes au-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes au-sheet { from { opacity: 0; transform: translateY(100%); } to { opacity: 1; transform: none; } }
        @keyframes au-pop { from { opacity: 0; transform: translateY(18px) scale(.96); } to { opacity: 1; transform: none; } }
        @keyframes au-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .au-backdrop { animation: au-fade .25s ease-out both; }
        .au-dialog { animation: au-sheet .45s cubic-bezier(.22,1,.36,1) both; }
        @media (min-width: 640px) { .au-dialog { animation: au-pop .4s cubic-bezier(.22,1,.36,1) both; } }
        .au-in { animation: au-in .5s cubic-bezier(.22,1,.36,1) both; }
        @media (prefers-reduced-motion: reduce) { .au-backdrop, .au-dialog, .au-in { animation: none !important; } }
      `}</style>

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="au-dialog relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] sm:max-h-[92dvh] sm:max-w-[480px] sm:rounded-3xl"
      >
        {/* navy header */}
        <div className="relative shrink-0 overflow-hidden bg-[#142B45] px-6 pb-7 pt-6 text-white sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              WebkitMaskImage: "radial-gradient(ellipse at 85% 0%, #000 10%, transparent 70%)",
              maskImage: "radial-gradient(ellipse at 85% 0%, #000 10%, transparent 70%)",
            }}
          />
          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-10 h-32 w-32 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#D6A84F]/15 blur-3xl" />

          <button
            type="button"
            onClick={onBack}
            aria-label="Close"
            className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white/80 transition duration-300 hover:rotate-90 hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A84F] motion-reduce:hover:rotate-0"
          >
            <X size={18} />
          </button>

          <div key={mode} className="au-in relative flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#D6A84F] text-[#142B45] shadow-lg shadow-black/20">
              <HeaderIcon size={26} />
            </span>

            <div className="min-w-0 pr-8">
              <h2
                id="auth-title"
                className="font-display text-2xl font-semibold tracking-tight sm:text-[1.7rem]"
              >
                {pageTitle[mode]}
              </h2>
              <p className="mt-1 text-sm leading-6 text-white/60">
                {pageDescription[mode]}
              </p>
            </div>
          </div>

          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-transparent via-[#D6A84F] to-transparent" />
        </div>

        {/* scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8 sm:py-7">
          {showSwitch && (
            <div
              role="tablist"
              aria-label="Sign in or create account"
              className="relative mb-6 grid grid-cols-2 rounded-full bg-[#EDEFF3] p-1"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#142B45] shadow-md shadow-[#142B45]/25 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{ transform: `translateX(${mode === "register" ? "100%" : "0"})` }}
              />
              {[
                { id: "login", label: "Sign In" },
                { id: "register", label: "Create Account" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === t.id}
                  onClick={() => mode !== t.id && changeMode(t.id)}
                  className={`relative z-10 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A84F] ${
                    mode === t.id ? "text-white" : "text-slate-500 hover:text-[#142B45]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          <div key={mode} className="au-in">
            {message && (
              <div
                key={`${message.type}-${message.text}`}
                className={`au-in mb-5 flex items-start gap-3 rounded-xl border p-4 text-sm leading-6 ${
                  message.type === "success"
                    ? "border-emerald-100 bg-emerald-50 text-emerald-800"
                    : "border-red-100 bg-red-50 text-red-700"
                }`}
                role="alert"
              >
                {message.type === "success" ? (
                  <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                )}

                <span>{message.text}</span>
              </div>
            )}

            {renderForm()}
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
            <ShieldCheck size={13} />
            EDULAB University Library · Secure Student Access
          </p>
        </div>
      </div>
    </div>
  );
}