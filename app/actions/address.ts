import { createClient } from "@/lib/supabase/client";

export type AddressType = "home" | "work" | "other";

export type AddressRecord = {
  id: string;
  customer_id: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  state: string;
  postal_code: string;
  address_type: AddressType;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type AddressInput = {
  phone: string;
  address_line_1: string;
  address_line_2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  address_type: AddressType;
  is_default: boolean;
};

async function getAuthenticatedUserId() {
  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("User not authenticated.");
  }

  return { supabase, userId: user.id };
}

export async function getAddresses(): Promise<AddressRecord[]> {
  const { supabase, userId } = await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("customer_id", userId)
    .is("deleted_at", null)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message || "Failed to load addresses.");
  }

  return (data ?? []) as AddressRecord[];
}

export async function createAddress(
  input: AddressInput,
): Promise<AddressRecord> {
  const { supabase, userId } = await getAuthenticatedUserId();

  if (input.is_default) {
    const { error: resetError } = await supabase
      .from("addresses")
      .update({ is_default: false, updated_at: new Date().toISOString() })
      .eq("customer_id", userId)
      .is("deleted_at", null);

    if (resetError) {
      throw new Error(resetError.message || "Failed to update default address.");
    }
  }

  const { data, error } = await supabase
    .from("addresses")
    .insert({
      customer_id: userId,
      phone: input.phone.trim(),
      address_line_1: input.address_line_1.trim(),
      address_line_2: input.address_line_2?.trim() || null,
      city: input.city.trim(),
      state: input.state.trim(),
      postal_code: input.postal_code.trim(),
      address_type: input.address_type,
      is_default: input.is_default,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Failed to add address.");
  }

  return data as AddressRecord;
}

export async function updateAddress(
  id: string,
  input: AddressInput,
): Promise<AddressRecord> {
  const { supabase, userId } = await getAuthenticatedUserId();
  const now = new Date().toISOString();

  if (input.is_default) {
    const { error: resetError } = await supabase
      .from("addresses")
      .update({ is_default: false, updated_at: now })
      .eq("customer_id", userId)
      .neq("id", id)
      .is("deleted_at", null);

    if (resetError) {
      throw new Error(resetError.message || "Failed to update default address.");
    }
  }

  const { data, error } = await supabase
    .from("addresses")
    .update({
      phone: input.phone.trim(),
      address_line_1: input.address_line_1.trim(),
      address_line_2: input.address_line_2?.trim() || null,
      city: input.city.trim(),
      state: input.state.trim(),
      postal_code: input.postal_code.trim(),
      address_type: input.address_type,
      is_default: input.is_default,
      updated_at: now,
    })
    .eq("id", id)
    .eq("customer_id", userId)
    .is("deleted_at", null)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || "Failed to update address.");
  }

  return data as AddressRecord;
}

export async function setDefaultAddress(id: string): Promise<void> {
  const { supabase, userId } = await getAuthenticatedUserId();
  const now = new Date().toISOString();

  const { error: resetError } = await supabase
    .from("addresses")
    .update({ is_default: false, updated_at: now })
    .eq("customer_id", userId)
    .is("deleted_at", null);

  if (resetError) {
    throw new Error(resetError.message || "Failed to update default address.");
  }

  const { error } = await supabase
    .from("addresses")
    .update({ is_default: true, updated_at: now })
    .eq("id", id)
    .eq("customer_id", userId)
    .is("deleted_at", null);

  if (error) {
    throw new Error(error.message || "Failed to set default address.");
  }
}

export async function deleteAddress(id: string): Promise<void> {
  const { supabase, userId } = await getAuthenticatedUserId();
  const now = new Date().toISOString();

  const { error } = await supabase
    .from("addresses")
    .update({
      deleted_at: now,
      is_default: false,
      updated_at: now,
    })
    .eq("id", id)
    .eq("customer_id", userId)
    .is("deleted_at", null);

  if (error) {
    throw new Error(error.message || "Failed to delete address.");
  }
}
