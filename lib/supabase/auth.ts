
import { createClient } from "@/lib/supabase/client";

// SIGNUP
export async function signup(
    name: string,
    username: string,
    email: string,
    password: string
) {
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name,
                username,
            },
        },
    });

    if (error) {
        throw error;
    }

    return data;
}

// LOGIN
export async function login(
    email: string,
    password: string
) {
    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        throw error;
    }

    return data;
}

// LOGOUT
export async function logout() {
    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
        throw error;
    }
}

// CHANGE PASSWORD
export async function changePassword(
    oldPassword: string,
    newPassword: string
) {
    const supabase = createClient();

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || !user.email) {
        throw new Error("User not authenticated.");
    }

    const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: oldPassword,
    });

    if (verifyError) {
        throw new Error("Old password is incorrect.");
    }

    const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
    });

    if (updateError) {
        throw new Error(updateError.message || "Failed to update password.");
    }
}
