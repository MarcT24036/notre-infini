
import { supabase } from './supabase.js';


/* =========================
   UTILISATEUR ACTUEL
========================= */

export async function getCurrentUser() {

    const { data, error } =
        await supabase.auth.getUser();

    if (error || !data.user) {

        return null;

    }

    return data.user;

}


/* =========================
   VÉRIFICATION DU PROFIL
========================= */

export async function getProfile(userId) {

    const { data, error } = await supabase

        .from('profiles')

        .select('id, display_name, intro_seen')

        .eq('id', userId)

        .maybeSingle();


    if (error) {

        throw error;

    }

    return data;

}


/* =========================
   CONNEXION
========================= */

export async function signIn(email, password) {

    const { data, error } =
        await supabase.auth.signInWithPassword({

            email,
            password

        });


    if (error) {

        throw new Error(
            'Adresse courriel ou mot de passe incorrect.'
        );

    }


    try {

        const profile = await getProfile(data.user.id);

        if (!profile) {

            throw new Error(
                "Ce compte n'est pas autorisé."
            );

        }

        return profile;

    } catch (error) {

        await supabase.auth.signOut({
            scope: 'local'
        });

        throw error;

    }

}


/* =========================
   PROTECTION DES PAGES
========================= */

export async function requireAuth() {

    try {

        const user = await getCurrentUser();

        if (user) {

            const profile = await getProfile(user.id);

            if (profile) {

                return profile;

            }

        }

    } catch (error) {

        console.error(
            "Impossible de vérifier l'accès."
        );

    }


    await supabase.auth.signOut({
        scope: 'local'
    });

    window.location.replace(`${import.meta.env.BASE_URL}login.html`);

    return null;

}


/* =========================
   DÉCONNEXION
========================= */

export async function signOut() {

    const { error } =
        await supabase.auth.signOut({
            scope: 'local'
        });

    if (error) {

        throw error;

    }

   window.location.replace(`${import.meta.env.BASE_URL}login.html`);
}
