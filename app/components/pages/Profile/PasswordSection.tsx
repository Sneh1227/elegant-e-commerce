"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { changePassword } from "@/lib/supabase/auth";
import { getPasswordChecks, isStrongPassword } from "@/lib/validation/auth";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";

export default function PasswordSection() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const passwordChecks = getPasswordChecks(newPassword);

  const validateForm = () => {
    const newErrors = {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    };

    if (oldPassword.length === 0) {
      newErrors.oldPassword = "Please enter your old password.";
    }

    if (!isStrongPassword(newPassword)) {
      newErrors.newPassword =
        "Please create a strong password that meets all the requirements.";
    } else if (newPassword === oldPassword) {
      newErrors.newPassword =
        "New password must be different from your old password.";
    }

    if (confirmPassword !== newPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.values(newErrors).every((msg) => msg === "");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      await changePassword(oldPassword, newPassword);

      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({ oldPassword: "", newPassword: "", confirmPassword: "" });

      toast.add({
        type: "success",
        title: "Password updated",
        description: "Your password has been changed successfully.",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update password. Please try again.";

      if (message.toLowerCase().includes("old password")) {
        setErrors((prev) => ({ ...prev, oldPassword: message }));
      }

      toast.add({
        type: "error",
        title: "Password update failed",
        description: message,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-neutral-900">
        Change Password
      </h2>

      <form onSubmit={handleSubmit} noValidate className="max-w-xl space-y-6 text-gray-600">
        <FieldGroup className="gap-5">
          {/* Old Password */}
          <Field className="gap-1.5">
            <FieldLabel htmlFor="old-password">Old Password *</FieldLabel>
            <div className="relative">
              <Input
                id="old-password"
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => {
                  setOldPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, oldPassword: "" }));
                }}
                placeholder="Enter old password"
                maxLength={50}
                className="h-10 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowOld((prev) => !prev)}
                aria-label={showOld ? "Hide old password" : "Show old password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
              >
                {showOld ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
            {errors.oldPassword && (
              <p className="text-xs text-red-500">{errors.oldPassword}</p>
            )}
          </Field>

          {/* New Password */}
          <Field className="gap-1.5">
            <FieldLabel htmlFor="new-password">New Password *</FieldLabel>
            <div className="relative">
              <Input
                id="new-password"
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, newPassword: "" }));
                }}
                placeholder="Enter new password"
                maxLength={20}
                className="h-10 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? "Hide new password" : "Show new password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
              >
                {showNew ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="text-xs text-red-500">{errors.newPassword}</p>
            )}

            <div className="mt-1.5 space-y-1 text-xs">
              <p className="font-medium text-gray-600">
                Password must contain:
              </p>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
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
                    className={item.valid ? "text-green-600" : "text-gray-500"}
                  >
                    {item.valid ? "✓" : "○"} {item.label}
                  </p>
                ))}
              </div>
            </div>
          </Field>

          {/* Confirm New Password */}
          <Field className="gap-1.5">
            <FieldLabel htmlFor="confirm-password">
              Repeat New Password *
            </FieldLabel>
            <div className="relative">
              <Input
                id="confirm-password"
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                }}
                placeholder="Repeat new password"
                maxLength={20}
                className="h-10 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
              >
                {showConfirm ? (
                  <EyeOffIcon size={18} />
                ) : (
                  <EyeIcon size={18} />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-red-500">{errors.confirmPassword}</p>
            )}
          </Field>
        </FieldGroup>

        <Button type="submit" disabled={saving}>
          {saving ? "Updating Password..." : "Save Password"}
        </Button>
      </form>
    </div>
  );
}
