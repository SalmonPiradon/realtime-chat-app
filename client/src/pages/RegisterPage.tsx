import { useState, type SubmitEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../contexts/authentication";
import AuthLayout from "../components/AuthLayout";

type Field = "username" | "displayName" | "email" | "password" | "confirmPassword";

const inputBase =
  "h-11 w-full rounded-sm border border-border bg-surface px-3 text-body text-text placeholder:text-subtle focus:border-2 focus:border-primary focus:outline-none";
const inputError = "border-danger bg-danger-soft focus:border-danger";
const emptyErrors = { username: "", displayName: "", email: "", password: "", confirmPassword: "" };

function RegisterPage() {
  const { register } = useAuth();

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorsMessage, setErrorsMessage] = useState(emptyErrors);

  const clearError = (field: Field) =>
    setErrorsMessage((prev) => ({ ...prev, [field]: "" }));

  // บาง error ต้องตรวจใน backend เช่น Email is already in use
  const showBackendError = (message?: string) => {
    const text = message || "Something went wrong. Please try again.";
    const lower = text.toLowerCase();

    if (lower.includes("username")) {
      setErrorsMessage({ ...emptyErrors, username: text });
      return;
    }

    if (lower.includes("email")) {
      setErrorsMessage({ ...emptyErrors, email: text });
      return;
    }

    setErrorsMessage({ ...emptyErrors, email: text });
  };

  const validateForm = () => {
    const next = { ...emptyErrors };
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedName = displayName.trim();

    if (username.trim().length < 3 || username.trim().length > 20) {
      next.username = "Username must be 3-20 characters";
    }
    if (!trimmedName) {
      next.displayName = "Display name is required";
    } else if (trimmedName.length > 30) {
      next.displayName = "Display name must be at most 30 characters";
    }
    if (!emailPattern.test(email.trim())) {
      next.email = "Enter a valid email address";
    }
    if (password.length < 6) {
      next.password = "Password must be at least 6 characters";
    }
    if (password !== confirmPassword) {
      next.confirmPassword = "Passwords do not match";
    }

    setErrorsMessage(next);
    return Object.values(next).every((message) => !message);
  };

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (!validateForm()) return;

    try {
      await register({
        username: username.trim(),
        displayName: displayName.trim(),
        email: email.trim(),
        password,
      });
    } catch (error) {
      const errorData = axios.isAxiosError(error) ? error.response?.data : undefined;
      showBackendError(typeof errorData === "string" ? errorData : undefined);
    }
  };

  const inputClass = (field: Field) =>
    errorsMessage[field] ? `${inputBase} ${inputError}` : inputBase;

  const fieldError = (field: Field) =>
    errorsMessage[field] ? <p className="mt-1 text-caption text-danger">{errorsMessage[field]}</p> : null;

  return (
    <AuthLayout>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-h1 font-bold">Create your account</h1>
        <p className="text-body text-muted">Join Huddle and start chatting in seconds.</p>
      </div>

      <form className="flex flex-col gap-4.5" onSubmit={handleSubmit}>
        <div className="flex flex-col">
          <label className="mb-1.5 text-label font-medium text-text" htmlFor="username">Username</label>
          <input
            className={inputClass("username")}
            id="username"
            name="username"
            value={username}
            placeholder="e.g. piradon"
            onChange={(event) => {
              setUsername(event.target.value);
              clearError("username");
            }}
          />
          {fieldError("username")}
        </div>

        <div className="flex flex-col">
          <label className="mb-1.5 text-label font-medium text-text" htmlFor="displayName">Display name</label>
          <input
            className={inputClass("displayName")}
            id="displayName"
            name="displayName"
            value={displayName}
            onChange={(event) => {
              setDisplayName(event.target.value);
              clearError("displayName");
            }}
          />
          {fieldError("displayName")}
        </div>

        <div className="flex flex-col">
          <label className="mb-1.5 text-label font-medium text-text" htmlFor="email">Email</label>
          <input
            className={inputClass("email")}
            id="email"
            name="email"
            type="email"
            value={email}
            placeholder="you@example.com"
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
          />
          {fieldError("email")}
        </div>

        <div className="flex flex-col">
          <label className="mb-1.5 text-label font-medium text-text" htmlFor="password">Password</label>
          <input
            className={inputClass("password")}
            id="password"
            name="password"
            type="password"
            value={password}
            placeholder="Create a password"
            onChange={(event) => {
              setPassword(event.target.value);
              clearError("password");
            }}
          />
          {fieldError("password")}
        </div>

        <div className="flex flex-col">
          <label className="mb-1.5 text-label font-medium text-text" htmlFor="confirmPassword">Confirm password</label>
          <input
            className={inputClass("confirmPassword")}
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            placeholder="Repeat your password"
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              clearError("confirmPassword");
            }}
          />
          {fieldError("confirmPassword")}
        </div>

        <button className="btn btn-primary w-full" type="submit">
          Create account
        </button>
      </form>

      <p className="flex justify-center gap-1 text-body text-muted">
        Already have an account? <Link className="font-medium text-primary no-underline hover:underline" to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
