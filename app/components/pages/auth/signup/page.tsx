"use client";

import { signup } from "@/lib/supabase/auth";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Field, FieldDescription, FieldGroup } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Checkbox } from "@/app/components/ui/checkbox";
import Image from "next/image";
import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

type SignupProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchToSignin: () => void;
};

export default function Signup({
  open,
  onOpenChange,
  onSwitchToSignin,
}: SignupProps) {
  const [checked, setChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Password strength conditions
  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const isStrongPassword = Object.values(passwordChecks).every(Boolean);

  // Form validation
  const validateForm = () => {
    if (name.trim().length < 2) {
      return "Name must contain at least 2 characters.";
    }

    if (!/^[\p{L}\p{M}][\p{L}\p{M}\s'-]*$/u.test(name.trim())) {
      return "Name can contain only letters, spaces, hyphens and apostrophes.";
    }

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) {
      return "Username must be 3–20 characters and contain only letters, numbers or underscores.";
    }

    if (
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return "Please enter a valid email address.";
    }

    if (!isStrongPassword) {
      return "Please create a strong password that meets all the requirements.";
    }

    if (!checked) {
      return "Please accept the Privacy Policy and Terms of Use.";
    }

    return "";
  };

  const clearInputs = () => {
    setName("");
    setEmail("");
    setUsername("");
    setPassword("");
    setError("");
    setChecked(false);
  };

  // Signup handler
  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const data = await signup(
        name.trim(),
        username.trim(),
        email.trim(),
        password,
      );

      if (data.session) {
        setSuccess("Account created successfully!");
        clearInputs();
      } else {
        setSuccess("Please check your email to verify your account.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value);
        if (!value) {
          clearInputs();
        }
      }}
    >
      <DialogContent className="lg:max-w-[100vh] p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image Section */}
          <div className="relative h-48 md:h-[580px]">
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10">
              <h2 className="text-2xl font-semibold text-black">3legant.</h2>
            </div>

            <Image
              src="/images/auth-section/auth-hero.png"
              alt="auth-image"
              fill
              priority
              className="object-cover"
            />
          </div>

          {/* Form Section */}
          <form onSubmit={handleSignup} noValidate>
            <div className="flex flex-col justify-center gap-5 p-6 sm:p-8">
              <DialogHeader>
                <DialogTitle className="text-3xl font-bold">
                  Sign up
                </DialogTitle>

                <DialogDescription>
                  Already have an account?{" "}
                  <Button
                    type="button"
                    onClick={() => {
                      (clearInputs(), onSwitchToSignin());
                    }}
                    className="bg-transparent p-0 hover:bg-transparent text-green-500 font-medium"
                  >
                    Sign in
                  </Button>
                </DialogDescription>
              </DialogHeader>

              <FieldGroup>
                {/* Name */}
                <Field>
                  <Input
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError("");
                    }}
                    maxLength={50}
                    required
                  />
                </Field>

                {/* Username */}
                <Field>
                  <Input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError("");
                    }}
                    maxLength={25}
                    required
                  />
                </Field>

                {/* Email */}
                <Field>
                  <Input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    maxLength={50}
                    required
                  />
                </Field>

                {/* Password */}
                <Field>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError("");
                      }}
                      className="pr-12"
                      maxLength={20}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showPassword ? (
                        <EyeOffIcon size={18} />
                      ) : (
                        <EyeIcon size={18} />
                      )}
                    </button>
                  </div>

                  {/* Password requirements */}
                  <div className="mt-2 space-y-1 text-xs">
                    <p className="font-medium text-gray-600">
                      Password must contain:
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      {[
                        {
                          label: "At least 8 characters",
                          valid: passwordChecks.length,
                        },
                        {
                          label: "One uppercase letter",
                          valid: passwordChecks.uppercase,
                        },
                        {
                          label: "One lowercase letter",
                          valid: passwordChecks.lowercase,
                        },
                        { label: "One number", valid: passwordChecks.number },
                        {
                          label: "One special character",
                          valid: passwordChecks.special,
                        },
                      ].map((item) => (
                        <p
                          key={item.label}
                          className={
                            item.valid ? "text-green-600" : "text-gray-500"
                          }
                        >
                          {item.valid ? "✓" : "○"} {item.label}
                        </p>
                      ))}
                    </div>
                  </div>
                </Field>

                {/* Terms and Conditions */}
                <div className="flex gap-3 items-start">
                  <Checkbox
                    className="border-neutral-500 dark:border-neutral-300"
                    checked={checked}
                    onCheckedChange={(value) => {
                      setChecked(value === true);
                      setError("");
                    }}
                  />

                  <FieldDescription className="text-xs">
                    I agree with{" "}
                    <span className="font-semibold text-black">
                      Privacy Policy
                    </span>{" "}
                    and{" "}
                    <span className="font-semibold text-black">
                      Terms of Use
                    </span>
                  </FieldDescription>
                </div>
              </FieldGroup>

              {/* Error and Success Messages */}
              {error && (
                <p className="text-sm text-red-500" role="alert">
                  {error}
                </p>
              )}

              {success && (
                <p className="text-sm text-green-600" role="status">
                  {success}
                </p>
              )}

              {/* Signup Button */}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating account..." : "Sign up"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
