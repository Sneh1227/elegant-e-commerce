"use client";
import { login } from "@/lib/supabase/auth";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import Image from "next/image";
import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { toast } from "@/components/ui/toast";

type SigninProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchToSignup: () => void;
};

export default function Signin({
  open,
  onOpenChange,
  onSwitchToSignup,
}: SigninProps) {
  const [checked, setChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const validateForm = () => {
    const newErrors = {
      email: "",
      password: "",
    };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (password.trim().length === 0) {
      newErrors.password = "Please enter a password.";
    }

    setErrors(newErrors);

    return Object.values(newErrors).every((error) => error === "");
  };

  const clearInputs = () => {
    setEmail("");
    setPassword("");
    setError("");
    setChecked(false);

    setErrors({
      email: "",
      password: "",
    });
  };
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    const isvalid = validateForm();
    if (!isvalid) {
      return;
    }

    try {
      setLoading(true);
      const data = await login(email.trim(), password);

      if (data?.user) {
        clearInputs();
        onOpenChange(false);
        toast.add({
          type: "success",
          title: "Welcome back!",
          description: "You have signed in successfully.",
        });
      } else {
        const message = "Invalid login credentials.";
        setError(message);
        toast.add({
          type: "error",
          title: "Sign in failed",
          description: message,
        });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Login failed.";
      setError(message);
      toast.add({
        type: "error",
        title: "Sign in failed",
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
      <DialogContent className="lg:max-w-[100vh] p-0 overflow-hidden max-h-[90vh]">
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
          <div className="flex items-center justify-center px-6 py-8  lg:px-12">
            <div className="w-full max-w-sm flex flex-col gap-6">
              <DialogHeader>
                <DialogTitle className="text-3xl font-bold">
                  Sign in
                </DialogTitle>

                <DialogDescription>
                  Don't have an account ?{" "}
                  <Button
                    type="button"
                    onClick={() => {
                      (clearInputs(), onSwitchToSignup());
                    }}
                    className="bg-transparent p-0 hover:bg-transparent text-green-500 font-medium"
                  >
                    Sign up
                  </Button>
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleLogin} noValidate>
                <FieldGroup>
                  <Field>
                    <Input
                      type="text"
                      id="name"
                      placeholder="Enter email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors((prev) => ({ ...prev, email: "" }));
                      }}
                      maxLength={50}
                      required
                    />
                    {errors.email && (
                      <p className="text-xs text-red-500">{errors.email}</p>
                    )}
                  </Field>

                  {/* Password Field */}
                  <Field>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        id="pass"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setErrors((prev) => ({ ...prev, password: "" }));
                        }}
                        required
                        maxLength={50}
                        className="pr-12"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
                      >
                        {showPassword ? (
                          <EyeOffIcon size={15} />
                        ) : (
                          <EyeIcon size={15} />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-red-500">{errors.password}</p>
                    )}
                  </Field>
                  {error && (
                    <p className="flex justify-center text-xs text-red-500">
                      {error}
                    </p>
                  )}

                  {/* Checkbox */}
                  <div className="flex justify-between items-center mt-1">
                    <div className="flex gap-3">
                      <Checkbox
                        className="border-neutral-500 dark:border-neutral-300"
                        checked={checked}
                        onCheckedChange={(value) => setChecked(value === true)}
                      />

                      <FieldDescription>Remember me</FieldDescription>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm hover:text-black">
                        Forgot password?
                      </p>
                    </div>
                  </div>
                </FieldGroup>

                <Button
                  type="submit"
                  className="w-full mt-2"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
