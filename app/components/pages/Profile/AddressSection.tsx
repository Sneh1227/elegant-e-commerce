"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseIcon,
  HomeIcon,
  Loader2Icon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import {
  createAddress,
  deleteAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
  type AddressInput,
  type AddressRecord,
  type AddressType,
} from "@/app/actions/address";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const addressTypeOptions: {
  value: AddressType;
  label: string;
  icon: typeof HomeIcon;
}[] = [
  { value: "home", label: "Home", icon: HomeIcon },
  { value: "work", label: "Work", icon: BriefcaseIcon },
  { value: "other", label: "Other", icon: MapPinIcon },
];

const emptyForm: AddressInput = {
  phone: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  postal_code: "",
  address_type: "home",
  is_default: false,
};

type FormErrors = {
  phone: string;
  address_line_1: string;
  city: string;
  state: string;
  postal_code: string;
};

const emptyErrors: FormErrors = {
  phone: "",
  address_line_1: "",
  city: "",
  state: "",
  postal_code: "",
};

export default function AddressSection() {
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressInput>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>(emptyErrors);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AddressRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [settingDefaultId, setSettingDefaultId] = useState<string | null>(null);

  const fetchAddresses = async () => {
    try {
      const data = await getAddresses();
      setAddresses(data);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Failed to load addresses",
        description:
          error instanceof Error ? error.message : "Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadAddresses = async () => {
      try {
        const data = await getAddresses();
        if (active) {
          setAddresses(data);
        }
      } catch (error) {
        if (active) {
          toast.add({
            type: "error",
            title: "Failed to load addresses",
            description:
              error instanceof Error
                ? error.message
                : "Please try again later.",
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAddresses();
    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      is_default: addresses.length === 0,
    });
    setErrors(emptyErrors);
    setFormOpen(true);
  };

  const openEditModal = (address: AddressRecord) => {
    setEditingId(address.id);
    setForm({
      phone: address.phone,
      address_line_1: address.address_line_1,
      address_line_2: address.address_line_2 ?? "",
      city: address.city,
      state: address.state,
      postal_code: address.postal_code,
      address_type: address.address_type,
      is_default: address.is_default,
    });
    setErrors(emptyErrors);
    setFormOpen(true);
  };

  const validateForm = () => {
    const newErrors: FormErrors = { ...emptyErrors };

    const digitsOnly = form.phone.replace(/\D/g, "");
    if (!/^[+\d][\d\s()-]{6,19}$/.test(form.phone.trim()) || digitsOnly.length < 7) {
      newErrors.phone = "Please enter a valid phone number.";
    }

    if (form.address_line_1.trim().length < 3) {
      newErrors.address_line_1 =
        "Address line 1 must be at least 3 characters.";
    }

    if (form.city.trim().length < 3) {
      newErrors.city = "Please enter a valid city.";
    }

    if (form.state.trim().length < 3) {
      newErrors.state = "Please enter a valid state.";
    }

    if (!/^[a-zA-Z0-9\s-]{3,12}$/.test(form.postal_code.trim())) {
      newErrors.postal_code = "Please enter a valid postal code.";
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
      if (editingId) {
        await updateAddress(editingId, form);
        toast.add({
          type: "success",
          title: "Address updated",
          description: "Your address has been updated successfully.",
        });
      } else {
        await createAddress(form);
        toast.add({
          type: "success",
          title: "Address added",
          description: "Your new address has been saved.",
        });
      }
      setFormOpen(false);
      await fetchAddresses();
    } catch (error) {
      toast.add({
        type: "error",
        title: editingId ? "Update failed" : "Save failed",
        description:
          error instanceof Error ? error.message : "Unable to save address.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      setSettingDefaultId(id);
      await setDefaultAddress(id);
      await fetchAddresses();
      toast.add({
        type: "success",
        title: "Default address updated",
        description: "Your default delivery address has been changed.",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Update failed",
        description:
          error instanceof Error
            ? error.message
            : "Unable to set default address.",
      });
    } finally {
      setSettingDefaultId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      await deleteAddress(deleteTarget.id);
      setDeleteTarget(null);
      await fetchAddresses();
      toast.add({
        type: "success",
        title: "Address deleted",
        description: "The address has been removed.",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Delete failed",
        description:
          error instanceof Error ? error.message : "Unable to delete address.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-neutral-900">Address</h2>

        <Button
          type="button"
          size="sm"
          onClick={openCreateModal}
          className="gap-1.5"
        >
          <PlusIcon className="size-4" aria-hidden="true" />
          Add New Address
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2Icon className="size-5 animate-spin" />
        </div>
      ) : addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-neutral-200/70 text-neutral-600">
            <MapPinIcon className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-medium text-neutral-900">
              No saved addresses
            </p>
            <p className="text-sm text-neutral-500">
              Add a home, work, or other delivery address to speed up checkout.
            </p>
          </div>
          <Button type="button" onClick={openCreateModal} className="mt-1">
            Add Address
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
          {addresses.map((address) => {
            const typeMeta =
              addressTypeOptions.find(
                (opt) => opt.value === address.address_type,
              ) ?? addressTypeOptions[0];
            const TypeIcon = typeMeta.icon;

            return (
              <div
                key={address.id}
                className={cn(
                  "flex flex-col justify-between rounded-xl border p-5 transition-colors",
                  address.is_default
                    ? "border-neutral-900 bg-neutral-50/50"
                    : "border-neutral-300 hover:border-neutral-400",
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-200/80 px-2.5 py-1 text-xs font-semibold capitalize text-neutral-800">
                        <TypeIcon className="size-3.5" aria-hidden="true" />
                        {typeMeta.label}
                      </span>
                      {address.is_default && (
                        <span className="rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white">
                          Default
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(address)}
                        aria-label="Edit address"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                      >
                        <PencilIcon className="size-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(address)}
                        aria-label="Delete address"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                      >
                        <Trash2Icon className="size-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1 text-sm text-neutral-700">
                    <p className="font-medium text-neutral-900">
                      {address.address_line_1}
                    </p>
                    {address.address_line_2 && (
                      <p className="text-neutral-600">
                        {address.address_line_2}
                      </p>
                    )}
                    <p className="text-neutral-600">
                      {address.city}, {address.state} {address.postal_code}
                    </p>
                    <p className="flex items-center gap-1.5 pt-1 text-neutral-600">
                      <PhoneIcon className="size-3.5" aria-hidden="true" />
                      {address.phone}
                    </p>
                  </div>
                </div>

                {!address.is_default && (
                  <div className="mt-4 border-t pt-3">
                    <button
                      type="button"
                      disabled={settingDefaultId === address.id}
                      onClick={() => handleSetDefault(address.id)}
                      className="text-xs font-medium text-neutral-700 underline-offset-4 hover:text-neutral-900 hover:underline disabled:opacity-50"
                    >
                      {settingDefaultId === address.id
                        ? "Setting default..."
                        : "Set as default"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Address Dialog */}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!saving) setFormOpen(open);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Address" : "Add New Address"}
            </DialogTitle>
            <DialogDescription>
              Fill in your delivery address details below.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <FieldGroup className="gap-4">
              {/* Address Type */}
              <Field className="gap-1.5">
                <FieldLabel>Address Type *</FieldLabel>
                <div className="grid grid-cols-3 gap-2">
                  {addressTypeOptions.map(({ value, label, icon: Icon }) => {
                    const active = form.address_type === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, address_type: value }))
                        }
                        className={cn(
                          "flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                          active
                            ? "border-neutral-900 bg-neutral-900 text-white"
                            : "border-input bg-background text-neutral-700 hover:bg-muted",
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </Field>

              {/* Phone */}
              <Field className="gap-1.5">
                <FieldLabel htmlFor="addr-phone">Phone Number *</FieldLabel>
                <Input
                  id="addr-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, phone: e.target.value }));
                    setErrors((prev) => ({ ...prev, phone: "" }));
                  }}
                  placeholder="+91 69857 85742"
                  maxLength={10}
                />
                {errors.phone && (
                  <p className="text-xs text-red-500">{errors.phone}</p>
                )}
              </Field>

              {/* Address Line 1 */}
              <Field className="gap-1.5">
                <FieldLabel htmlFor="addr-line-1">Address Line 1 *</FieldLabel>
                <Input
                  id="addr-line-1"
                  type="text"
                  value={form.address_line_1}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      address_line_1: e.target.value,
                    }));
                    setErrors((prev) => ({ ...prev, address_line_1: "" }));
                  }}
                  placeholder="House no., street name"
                  maxLength={120}
                />
                {errors.address_line_1 && (
                  <p className="text-xs text-red-500">
                    {errors.address_line_1}
                  </p>
                )}
              </Field>

              {/* Address Line 2 */}
              <Field className="gap-1.5">
                <FieldLabel htmlFor="addr-line-2">
                  Address Line 2 (Optional)
                </FieldLabel>
                <Input
                  id="addr-line-2"
                  type="text"
                  value={form.address_line_2 ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      address_line_2: e.target.value,
                    }))
                  }
                  placeholder="Apartment, suite, landmark"
                  maxLength={120}
                />
              </Field>

              {/* City, State, Postal Code */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="addr-city">City *</FieldLabel>
                  <Input
                    id="addr-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, city: e.target.value }));
                      setErrors((prev) => ({ ...prev, city: "" }));
                    }}
                    placeholder="City"
                    maxLength={60}
                  />
                  {errors.city && (
                    <p className="text-xs text-red-500">{errors.city}</p>
                  )}
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="addr-state">State *</FieldLabel>
                  <Input
                    id="addr-state"
                    type="text"
                    value={form.state}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, state: e.target.value }));
                      setErrors((prev) => ({ ...prev, state: "" }));
                    }}
                    placeholder="State"
                    maxLength={60}
                  />
                  {errors.state && (
                    <p className="text-xs text-red-500">{errors.state}</p>
                  )}
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="addr-postal">Postal Code *</FieldLabel>
                  <Input
                    id="addr-postal"
                    type="text"
                    value={form.postal_code}
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        postal_code: e.target.value,
                      }));
                      setErrors((prev) => ({ ...prev, postal_code: "" }));
                    }}
                    placeholder="Postal code"
                    maxLength={12}
                  />
                  {errors.postal_code && (
                    <p className="text-xs text-red-500">{errors.postal_code}</p>
                  )}
                </Field>
              </div>

              {/* Is Default */}
              <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-neutral-700">
                <Checkbox
                  checked={form.is_default}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({
                      ...prev,
                      is_default: checked === true,
                    }))
                  }
                />
                <span>Set as default address</span>
              </label>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Save Address"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete this address?</DialogTitle>
            <DialogDescription>
              This will remove{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.address_line_1}
              </span>{" "}
              from your saved addresses.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
