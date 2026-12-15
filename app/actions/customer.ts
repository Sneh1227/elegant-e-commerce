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