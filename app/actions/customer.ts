import { createClient } from "@/lib/supabase/client";

export const getCustomerDetails = async () => {
    const supabase = createClient();

    const { data: { user }, error: authError, } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error("user not autenticated!");
    }

    const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("id", user.id)
        .single();

    if (error) {
        throw error;
    }

    return data;
}

export const updateCustomerDetails = async (name: string, username: string) => {
    const supabase = createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error("User not authenticated!");
    }

    const trimmedName = name.trim();
    const trimmedUsername = username.trim();

    const { data, error } = await supabase
        .from("customers")
        .update({
            name: trimmedName,
            username: trimmedUsername,
        })
        .eq("id", user.id)
        .select()
        .single();

    if (error) {
        if (error.code === "23505") {
            throw new Error("This username is already taken.");
        }
        throw new Error(error.message || "Failed to update account details.");
    }

    const { error: metadataError } = await supabase.auth.updateUser({
        data: {
            name: trimmedName,
            username: trimmedUsername,
        },
    });

    if (metadataError) {
        throw new Error(metadataError.message || "Failed to sync user profile.");
    }

    return data;
}