
import React, { useEffect, useState } from "react";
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
  Camera,
  ImagePlus,
  X,
} from "lucide-react";

import api from "../services/api";

export default function AuthPage({ onBack, onLogin }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const [verificationEmail, setVerificationEmail] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("pending");

  const [resetToken, setResetToken] = useState("");

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    studentId: "",
    semester: "",
    phone: "",
    password: "",
    newPassword: "",
    confirmPassword: "",
  });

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
    setMode(nextMode);
    setMessage(null);
    setShowPassword(false);
  };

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

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      showMessage(
        "error",
        "Please select a JPG, PNG or WebP image."
      );

      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showMessage(
        "error",
        "Profile photo must not exceed 2 MB."
      );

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

      showMessage(
        "success",
        data.message ||
          "Email verified successfully. You can now log in."
      );
    } catch (error) {
      setVerificationStatus("error");

      showMessage(
        "error",
        error.message || "Email verification failed."
      );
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

    if (currentPath !== "/verify-email") {
      return;
    }

    const token = params.get("token");

    setMode("verify");

    if (!token) {
      setVerificationStatus("error");

      showMessage(
        "error",
        "Verification link is missing or invalid."
      );

      return;
    }

    // Remove token from browser address bar.
    window.history.replaceState(
      {},
      document.title,
      currentPath
    );

    handleVerify(token);
  }, []);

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

      const data = await api.post(
        "/auth/resend-verification",
        {
          email: verificationEmail,
        }
      );

      showMessage(
        "success",
        data.message ||
          "Please check your email for the verification link."
      );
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
      return showMessage(
        "error",
        "Passwords do not match."
      );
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

      const data = await api.post(
        "/auth/register",
        formData
      );

      setVerificationEmail(
        form.email.trim().toLowerCase()
      );

      setVerificationStatus("pending");
      setMode("verify");
      setMessage(null);

      setProfilePhoto(null);

      setForm((previous) => ({
        ...previous,
        password: "",
        confirmPassword: "",
      }));
    } catch (error) {
      showMessage(
        "error",
        error.message || "Registration failed."
      );
    } finally {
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
        showMessage(
          "error",
          "Unable to verify your session."
        );
      }
    } catch (error) {
      showMessage(
        "error",
        error.message || "Login failed."
      );
    } finally {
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

      const data = await api.post(
        "/auth/forgot-password",
        {
          email: form.email,
        }
      );

      const token = data.developmentResetToken || "";

      if (token) {
        setResetToken(token);
        setMode("reset");

        showMessage(
          "success",
          "Development reset token received. Create your new password below."
        );
      } else {
        showMessage(
          "success",
          data.message ||
            "If an account exists with this email, password reset instructions will be sent."
        );
      }
    } catch (error) {
      showMessage(
        "error",
        error.message || "Request failed."
      );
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
      return showMessage(
        "error",
        "Passwords do not match."
      );
    }

    try {
      setLoading(true);

      const data = await api.post(
        "/auth/reset-password",
        {
          token: resetToken,
          newPassword: form.newPassword,
        }
      );

      showMessage(
        "success",
        data.message ||
          "Password reset successful. Please log in."
      );

      setForm((previous) => ({
        ...previous,
        password: "",
        newPassword: "",
        confirmPassword: "",
      }));

      setTimeout(() => {
        changeMode("login");
      }, 1200);
    } catch (error) {
      showMessage(
        "error",
        error.message || "Password reset failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // INPUT STYLES
  // ======================================

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#D6A84F] focus:ring-4 focus:ring-[#D6A84F]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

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
      <label
        className={labelClass}
        htmlFor={name}
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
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
        />
      </div>
    </div>
  );

  // ======================================
  // PASSWORD INPUT
  // ======================================

  const renderPassword = (
    name,
    label,
    placeholder
  ) => (
    <div>
      <label
        className={labelClass}
        htmlFor={name}
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id={name}
          name={name}
          type={showPassword ? "text" : "password"}
          value={form[name]}
          onChange={updateField}
          placeholder={placeholder}
          required
          minLength={8}
          maxLength={72}
          className={`${inputClass} pr-12`}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#142B45]"
          aria-label={
            showPassword ? "Hide password" : "Show password"
          }
        >
          {showPassword ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );

  // ======================================
  // PROFILE PHOTO UPLOAD UI
  // ======================================

  const renderProfilePhoto = () => (
    <div>
      <label className={labelClass}>
        Profile Photo

        <span className="ml-2 font-normal text-slate-400">
          (Optional)
        </span>
      </label>

      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 sm:flex-row">
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#142B45] shadow-md">
          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Profile photo preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <User
              size={38}
              className="text-[#D6A84F]"
            />
          )}

          <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#D6A84F] text-[#142B45]">
            <Camera size={13} />
          </span>
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-sm font-bold text-[#142B45]">
            {profilePhoto
              ? "Photo selected"
              : "Upload your photo"}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            JPG, PNG or WebP. Maximum file size 2 MB.
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <label
              htmlFor="profilePhoto"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#142B45] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1d3b5d]"
            >
              <ImagePlus size={15} />

              {profilePhoto
                ? "Change Photo"
                : "Choose Photo"}
            </label>

            {profilePhoto && (
              <button
                type="button"
                onClick={removePhoto}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                <X size={14} />
                Remove
              </button>
            )}
          </div>

          {profilePhoto && (
            <p className="mt-2 max-w-full truncate text-xs text-slate-400">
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
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#142B45] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#142B45]/15 transition hover:bg-[#1d3b5d] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <>
          <Loader2
            size={18}
            className="animate-spin"
          />

          Please wait...
        </>
      ) : (
        <>
          {text}
          <ArrowRight size={18} />
        </>
      )}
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
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
                <Mail size={30} />
              </div>

              <h3 className="text-xl font-extrabold text-[#142B45]">
                Check Your Email
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                We've sent a verification link to:
              </p>

              <p className="mt-2 break-all font-bold text-[#142B45]">
                {verificationEmail}
              </p>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                Please open your inbox and click the verification
                link to activate your EDULAB account.
              </p>
            </div>

            <div className="text-center text-xs leading-5 text-slate-400">
              Didn't receive the email? Check your spam folder
              or request another verification email.
            </div>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={loading}
              className="w-full rounded-xl border border-[#D6A84F] px-5 py-3 font-bold text-[#96702D] transition hover:bg-[#D6A84F]/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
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

            <h3 className="mt-5 text-xl font-bold text-[#142B45]">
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
              <CheckCircle2
                size={38}
                className="text-emerald-600"
              />
            </div>

            <h3 className="mt-5 text-xl font-extrabold text-[#142B45]">
              Email Verified Successfully!
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Your EDULAB account is now verified.
              You can log in using your email and password.
            </p>

            <button
              type="button"
              onClick={() => {
                setForm((previous) => ({
                  ...previous,
                  email:
                    verificationEmail || previous.email,
                  password: "",
                }));

                setVerificationStatus("pending");
                changeMode("login");
              }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#142B45] px-5 py-3.5 font-bold text-white transition hover:bg-[#1d3b5d]"
            >
              Continue to Login
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        {verificationStatus === "error" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
              <AlertCircle
                size={40}
                className="mx-auto text-red-500"
              />

              <h3 className="mt-4 text-lg font-bold text-red-800">
                Verification Failed
              </h3>

              <p className="mt-2 text-sm leading-6 text-red-700">
                Your verification link may be invalid, expired,
                or already used.
              </p>
            </div>

            <div>
              <label
                className={labelClass}
                htmlFor="verificationEmail"
              >
                Registered Email Address
              </label>

              <input
                id="verificationEmail"
                type="email"
                value={verificationEmail}
                onChange={(e) =>
                  setVerificationEmail(e.target.value)
                }
                placeholder="Enter your registered email"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#D6A84F] focus:ring-4 focus:ring-[#D6A84F]/10"
              />
            </div>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={loading}
              className="w-full rounded-xl bg-[#142B45] px-5 py-3.5 font-bold text-white transition hover:bg-[#1d3b5d] disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : "Resend Verification Email"}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => changeMode("login")}
          className="w-full text-sm font-semibold text-slate-500 hover:text-[#142B45]"
        >
          Back to Login
        </button>
      </div>
    );
  };

  // ======================================
  // AUTH FORMS
  // ======================================

  const renderForm = () => {
    if (mode === "login") {
      return (
        <form
          onSubmit={handleLogin}
          className="space-y-5"
        >
          {renderInput(
            "email",
            "Email Address",
            "you@university.edu",
            Mail
          )}

          {renderPassword(
            "password",
            "Password",
            "Enter your password"
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => changeMode("forgot")}
              className="text-sm font-semibold text-[#9A742C] hover:underline"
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
        <form
          onSubmit={handleRegister}
          className="space-y-4"
        >
          {renderProfilePhoto()}

          {renderInput(
            "fullName",
            "Full Name",
            "Enter your full name",
            User
          )}

          {renderInput(
            "email",
            "University Email",
            "you@university.edu",
            Mail
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {renderInput(
              "studentId",
              "Student ID",
              "Your student ID",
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
            "Your contact number",
            Phone,
            "tel",
            false
          )}

          {renderPassword(
            "password",
            "Create Password",
            "Minimum 8 characters"
          )}

          {renderPassword(
            "confirmPassword",
            "Confirm Password",
            "Enter password again"
          )}

          <p className="text-xs leading-5 text-slate-500">
            By creating an account, you agree to use EDULAB
            in accordance with your university's library policies.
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
        <form
          onSubmit={handleForgotPassword}
          className="space-y-5"
        >
          {renderInput(
            "email",
            "Email Address",
            "Enter your registered email",
            Mail
          )}

          <p className="text-sm leading-6 text-slate-500">
            Submit your registered email address to request
            a password reset.
          </p>

          {submitButton("Request Password Reset")}

          <button
            type="button"
            onClick={() => changeMode("login")}
            className="w-full text-sm font-semibold text-slate-500 hover:text-[#142B45]"
          >
            Back to Login
          </button>
        </form>
      );
    }

    if (mode === "reset") {
      return (
        <form
          onSubmit={handleResetPassword}
          className="space-y-5"
        >
          <div>
            <label
              className={labelClass}
              htmlFor="resetToken"
            >
              Password Reset Token
            </label>

            <textarea
              id="resetToken"
              value={resetToken}
              onChange={(e) =>
                setResetToken(e.target.value.trim())
              }
              placeholder="Paste your reset token here"
              required
              rows={3}
              className="w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-[#D6A84F] focus:ring-4 focus:ring-[#D6A84F]/10"
            />
          </div>

          {renderPassword(
            "newPassword",
            "New Password",
            "Enter new password"
          )}

          {renderPassword(
            "confirmPassword",
            "Confirm New Password",
            "Enter new password again"
          )}

          {submitButton("Reset Password")}
        </form>
      );
    }

    return null;
  };

  // ======================================
  // PAGE TITLES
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

  // ======================================
  // MAIN PAGE
  // ======================================

  return (
    <main className="min-h-screen bg-[#F7F8FA]">

      {/* HEADER */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#142B45]"
          >
            <ArrowLeft size={18} />
            Back to Home
          </button>

          <a
            href="/"
            className="flex items-center gap-2.5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142B45] text-[#D6A84F]">
              <BookOpen size={22} />
            </span>

            <span className="text-xl font-extrabold tracking-tight text-[#142B45]">
              EDU<span className="text-[#B88B38]">LAB</span>
            </span>
          </a>

          <div className="hidden items-center gap-2 text-xs font-semibold text-slate-400 sm:flex">
            <ShieldCheck
              size={16}
              className="text-emerald-600"
            />
            Student Portal
          </div>
        </div>
      </header>

      {/* PAGE CONTENT */}

      <section className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-12 px-5 py-12 lg:grid-cols-2 lg:px-8">

        {/* LEFT SIDE */}

        <div className="hidden lg:block">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D6A84F]/30 bg-[#D6A84F]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#96702D]">
            <GraduationCap size={16} />
            University Library Portal
          </div>

          <h1 className="max-w-xl text-5xl font-extrabold leading-[1.15] tracking-tight text-[#142B45] xl:text-6xl">
            Your Knowledge.
            <br />
            Your <span className="text-[#B88B38]">Journey.</span>
            <br />
            Your Library.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-500">
            Access your academic resources, explore collections
            and manage your library experience — all in one place.
          </p>

          <div className="mt-10 flex flex-wrap gap-6">

            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#B88B38] shadow-sm">
                <BookOpen size={21} />
              </span>

              <div>
                <p className="text-sm font-bold text-[#142B45]">
                  Digital Library
                </p>

                <p className="text-xs text-slate-400">
                  Explore resources
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#B88B38] shadow-sm">
                <ShieldCheck size={21} />
              </span>

              <div>
                <p className="text-sm font-bold text-[#142B45]">
                  Secure Access
                </p>

                <p className="text-xs text-slate-400">
                  Student accounts
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT SIDE AUTH CARD */}

        <div className="mx-auto w-full max-w-[510px]">

          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9">

            {/* CARD HEADER */}

            <div className="mb-7">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#142B45] text-[#D6A84F]">

                {mode === "register" ? (
                  <GraduationCap size={24} />
                ) : mode === "verify" ? (
                  <ShieldCheck size={24} />
                ) : mode === "forgot" || mode === "reset" ? (
                  <KeyRound size={24} />
                ) : (
                  <BookOpen size={24} />
                )}

              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-[#142B45]">
                {pageTitle[mode]}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {pageDescription[mode]}
              </p>

            </div>

            {/* STATUS MESSAGE */}

            {message && (
              <div
                className={`mb-6 flex items-start gap-3 rounded-xl p-4 text-sm leading-6 ${
                  message.type === "success"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-700"
                }`}
                role="alert"
              >
                {message.type === "success" ? (
                  <CheckCircle2
                    size={19}
                    className="mt-0.5 shrink-0"
                  />
                ) : (
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0"
                  />
                )}

                <span>{message.text}</span>
              </div>
            )}

            {/* FORMS */}

            {renderForm()}

            {/* CARD FOOTER */}

            <div className="mt-7 border-t border-slate-100 pt-5 text-center">
              <p className="text-xs text-slate-400">
                EDULAB University Library Management System
              </p>

              <p className="mt-1 text-[11px] text-slate-300">
                Secure Student Access
              </p>
            </div>

          </div>
        </div>
      </section>
    </main>
  );
}
