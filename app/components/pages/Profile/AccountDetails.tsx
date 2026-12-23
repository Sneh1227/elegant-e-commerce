"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  getCustomerDetails,
  updateCustomerDetails,
} from "@/app/actions/customer";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { validateName, validateUsername } from "@/lib/validation/auth";
import { Loader2Icon, PencilIcon } from "lucide-react";

type CustomerDetails = {
  name: string;
  username: string;
  email: string;
};

export default function AccountDetails({ user }: { user: User }) {
  const [customer, setCustomer] = useState<CustomerDetails>({
    name: (user.user_metadata?.name as string) ?? "",
    username: (user.user_metadata?.username as string) ?? "",
    email: user.email ?? "",
  });
  const [draft, setDraft] = useState({
    name: (user.user_metadata?.name as string) ?? "",
    username: (user.user_metadata?.username as string) ?? "",
  });
  const [errors, setErrors] = useState({
    name: "",
    username: "",
  });
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const loadCustomer = async () => {
      try {
        const data = await getCustomerDetails();
        console.log(data);
        if (active && data) {
          const loaded = {
            name: data.name ?? (user.user_metadata?.name as string) ?? "",
            username:
              data.username ?? (user.user_metadata?.username as string) ?? "",
            email: data.email ?? user.email ?? "",
          };
          setCustomer(loaded);
          setDraft({ name: loaded.name, username: loaded.username });
        }
      } catch {
        // Fallback to auth user metadata if customers table query fails
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCustomer();
    return () => {
      active = false;
    };
  }, [user]);

  const startEditing = () => {
    setDraft({
      name: customer.name,
      username: customer.username,
    });
    setErrors({ name: "", username: "" });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraft({
      name: customer.name,
      username: customer.username,
    });
    setErrors({ name: "", username: "" });
    setIsEditing(false);
  };

  const validateForm = () => {
    const newErrors = {
      name: validateName(draft.name),
      username: validateUsername(draft.username),
    };
    setErrors(newErrors);
    return !newErrors.name && !newErrors.username;
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const trimmedName = draft.name.trim();
    const trimmedUsername = draft.username.trim();

    if (
      trimmedName === customer.name &&
      trimmedUsername === customer.username
    ) {
      setIsEditing(false);
      toast.add({
        type: "info",
        title: "No changes made",
        description: "Your account details are already up to date.",
      });
      return;
    }

    try {
      setSaving(true);
      await updateCustomerDetails(trimmedName, trimmedUsername);

      setCustomer((prev) => ({
        ...prev,
        name: trimmedName,
        username: trimmedUsername,
      }));
      setDraft({
        name: trimmedName,
        username: trimmedUsername,
      });
      setIsEditing(false);

      toast.add({
        type: "success",
        title: "Profile updated",
        description: "Your name and username have been saved.",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update account details.";
      toast.add({
        type: "error",
        title: "Update failed",
        description: message,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex max-w-xl items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold text-neutral-900">
            Account Details
          </h2>
          {loading && (
            <Loader2Icon
              className="size-4 animate-spin text-muted-foreground"
              aria-label="Loading details"
            />
          )}
        </div>

        {!isEditing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={startEditing}
            disabled={loading}
            className="gap-1.5"
          >
            <PencilIcon className="size-3.5" aria-hidden="true" />
            Edit
          </Button>
        )}
      </div>

      <form onSubmit={handleSave} noValidate className="max-w-xl space-y-6 text-gray-600">
        <FieldGroup className="gap-5">
          <Field className="gap-1.5">
            <FieldLabel htmlFor="account-name">Full Name *</FieldLabel>
            <Input
              id="account-name"
              type="text"
              value={isEditing ? draft.name : customer.name}
              onChange={(e) => {
                setDraft((prev) => ({ ...prev, name: e.target.value }));
                setErrors((prev) => ({ ...prev, name: "" }));
              }}
              readOnly={!isEditing}
              maxLength={50}
              placeholder="Your name"
              className={isEditing ? "h-10" : "h-10 bg-muted/30"}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name}</p>
            )}
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="account-username">
              Display Name / Username *
            </FieldLabel>
            <Input
              id="account-username"
              type="text"
              value={isEditing ? draft.username : customer.username}
              onChange={(e) => {
                setDraft((prev) => ({ ...prev, username: e.target.value }));
                setErrors((prev) => ({ ...prev, username: "" }));
              }}
              readOnly={!isEditing}
              maxLength={25}
              placeholder="Username"
              className={isEditing ? "h-10" : "h-10 bg-muted/30"}
            />
            {errors.username && (
              <p className="text-xs text-red-500">{errors.username}</p>
            )}
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="account-email">Email *</FieldLabel>
            <Input
              id="account-email"
              type="email"
              value={customer.email}
              readOnly
              disabled={isEditing}
              className="h-10 bg-muted/30"
            />
            {isEditing && (
              <FieldDescription className="text-xs">
                Only your name and username can be edited here.
              </FieldDescription>
            )}
          </Field>
        </FieldGroup>

        {isEditing && (
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={cancelEditing}
              disabled={saving}
            >
              Cancel
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
