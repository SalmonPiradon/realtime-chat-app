import { useState, type SubmitEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../contexts/authentication";
import AuthLayout from "../components/AuthLayout";

const inputBase =
  "h-11 w-full rounded-sm border border-border bg-surface px-3 text-body text-text placeholder:text-subtle focus:border-2 focus:border-primary focus:outline-none";
const inputError = "border-danger bg-danger-soft focus:border-danger";
const emptyErrors = { email: "", password: "" };

function LoginPage() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorsMessage, setErrorsMessage] = useState(emptyErrors);

  const clearError = (field: keyof typeof emptyErrors) =>
    setErrorsMessage((prev) => ({ ...prev, [field]: "" }));

  const showBackendError = (message?: string) => {
    setHasError(true);
    setErrorMessage(message || "Invalid email or password.");
  };

  const validateForm = () => {
    const next = { ...emptyErrors };
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      next.email = "Enter a valid email address";
    }
    if (!password) {
      next.password = "Password is required";
    }

    setErrorsMessage(next);
    return !next.email && !next.password;
  };

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    setHasError(false);
    setErrorMessage("");
    if (!validateForm()) return;

    try {
      await login({ email: email.trim(), password });
    } catch (error) {
      const errorData = axios.isAxiosError(error) ? error.response?.data : undefined;
      showBackendError(typeof errorData === "string" ? errorData : undefined);
    }
  };

  const inputClass = (field: keyof typeof emptyErrors) =>
    hasError || errorsMessage[field] ? `${inputBase} ${inputError}` : inputBase;

  const fieldError = (field: keyof typeof emptyErrors) =>
    errorsMessage[field] ? <p className="mt-1 text-caption text-danger">{errorsMessage[field]}</p> : null;

  return (
    <AuthLayout>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-h1 font-bold">Welcome back</h1>
        <p className="text-body text-muted">Log in to continue chatting with your team.</p>
      </div>

      {errorMessage && (
        <div className="rounded-sm border border-error-border bg-danger-soft px-3 py-2.5 text-body font-medium text-error-text" role="alert">
          {errorMessage}
        </div>
      )}

      <form className="flex flex-col gap-4.5" onSubmit={handleSubmit}>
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
              setHasError(false);
              setErrorMessage("");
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
            placeholder="Enter your password"
            onChange={(event) => {
              setPassword(event.target.value);
              clearError("password");
              setHasError(false);
              setErrorMessage("");
            }}
          />
          {fieldError("password")}
        </div>

        <button className="btn btn-primary w-full" type="submit">
          Log in
        </button>
      </form>

      <p className="flex justify-center gap-1 text-body text-muted">
        Don't have an account? <Link className="font-medium text-primary no-underline hover:underline" to="/register">Register</Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
