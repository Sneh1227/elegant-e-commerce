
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
