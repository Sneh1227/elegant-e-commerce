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
import { toast } from "@/app/components/ui/toast";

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

  const [errors, setErrors] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    terms: "",
  });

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
    const newErrors = {
      name: "",
      username: "",
      email: "",
      password: "",
      terms: "",
    };

    if (name.trim().length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    } else if (!/^[\p{L}\p{M}][\p{L}\p{M}\s'-]*$/u.test(name.trim())) {
      newErrors.name =
        "Name can contain only letters, spaces, hyphens and apostrophes.";
    }

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) {
      newErrors.username =
        "Username must be 3–20 characters and contain only letters, numbers or underscores.";
    }

    if (
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!isStrongPassword) {
      newErrors.password =
        "Please create a strong password that meets all the requirements.";
    }

    if (!checked) {
      newErrors.terms = "Please accept the Privacy Policy and Terms of Use.";
    }

    setErrors(newErrors);

    return Object.values(newErrors).every((error) => error === "");
  };

  const clearInputs = () => {
    setName("");
    setEmail("");
    setUsername("");
    setPassword("");
    setError("");
    setChecked(false);

    setErrors({
      name: "",
      username: "",
      email: "",
      password: "",
      terms: "",
    });
  };

  // Signup handler
  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const isValid = validateForm();

    if (!isValid) {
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
        onOpenChange(false);
        toast.add({
          type: "success",
          title: "Account created!",
          description: "Welcome to 3legant. Your account is ready.",
        });
      } else {
        setSuccess("Please check your email to verify your account.");
        toast.add({
          type: "success",
          title: "Account created!",
          description: "Please check your email to verify your account.",
        });
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      toast.add({
        type: "error",
        title: "Sign up failed",
        description: message,
      });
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
      <DialogContent className="lg:max-w-[100vh] p-0 overflow-y-auto md:overflow-hidden max-h-[90vh]">
        <div className="grid grid-cols-1 md:grid-cols-2 md:h-[620px] md:max-h-[90vh]">
          {/* Image Section */}
          <div className="relative h-48 md:h-full">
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
          <form
            onSubmit={handleSignup}
            noValidate
            className="flex md:h-full md:overflow-y-auto"
          >
            <div className="my-auto flex w-full flex-col gap-4 p-6 sm:p-7">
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

              <FieldGroup className="gap-3">
                {/* Name */}
                <Field className="gap-1">
                  <Input
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: "" }));
                    }}
                    maxLength={50}
                    required
                  />
                  {errors.name && (
                    <p className="text-xs leading-tight text-red-500">
                      {errors.name}
                    </p>
                  )}
                </Field>

                {/* Username */}
                <Field className="gap-1">
                  <Input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setErrors((prev) => ({ ...prev, username: "" }));
                    }}
                    maxLength={25}
                    required
                  />
                  {errors.username && (
                    <p className="text-xs leading-tight text-red-500">
                      {errors.username}
                    </p>
                  )}
                </Field>

                {/* Email */}
                <Field className="gap-1">
                  <Input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: "" }));
                    }}
                    maxLength={50}
                    required
                  />
                  {errors.email && (
                    <p className="text-xs leading-tight text-red-500">
                      {errors.email}
                    </p>
                  )}
                </Field>

                {/* Password */}
                <Field className="gap-1">
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrors((prev) => ({ ...prev, password: "" }));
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
                  {errors.password && (
                    <p className="text-xs leading-tight text-red-500">
                      {errors.password}
                    </p>
                  )}

                  {/* Password requirements */}
                  <div className="mt-1.5 space-y-1 text-xs">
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
                <Field className="gap-1">
                  <div className="flex gap-3 items-start">
                    <Checkbox
                      className="border-neutral-500 dark:border-neutral-300"
                      checked={checked}
                      onCheckedChange={(value) => {
                        setChecked(value === true);
                        setErrors((prev) => ({ ...prev, terms: "" }));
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
                  {errors.terms && (
                    <p className="text-xs leading-tight text-red-500">
                      {errors.terms}
                    </p>
                  )}
                </Field>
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
