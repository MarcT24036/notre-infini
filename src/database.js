import { supabase } from './supabase.js';

// ========================================
// MEMORIES
// ========================================

export async function getMemories() {

    const { data, error } = await supabase
        .from('memories')
        .select('*')
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });

    if (error) throw error;

    return data;
}

// ========================================
// DISCOVERIES
// ========================================

export async function getDiscoveries() {

    const { data, error } = await supabase
        .from('discoveries')
        .select('memory_id');

    if (error) throw error;

    return data.map(discovery => discovery.memory_id);
}

// ========================================
// PRIVATE STORAGE
// ========================================

export async function getImageUrl(imagePath) {

    if (!imagePath) return null;

    const { data, error } = await supabase.storage
        .from('memory-images')
        .createSignedUrl(imagePath, 3600);

    if (error) throw error;

    return data.signedUrl;
}
// ========================================
// IMAGE UPLOAD
// ========================================

export async function uploadImage(file, memoryId) {

    if (!file) return null;

    const allowedTypes = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
    };

    const extension = allowedTypes[file.type];

    if (!extension) {
        throw new Error("Format d'image non autorisé.");
    }

    if (file.size > 10 * 1024 * 1024) {
        throw new Error("L'image dépasse 10 Mo.");
    }

    const { data: { user }, error: authError } =
        await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error("Utilisateur non authentifié.");
    }

    const imagePath = `${user.id}/${memoryId}.${extension}`;

    const { error } = await supabase.storage
        .from('memory-images')
        .upload(imagePath, file, {
            contentType: file.type,
            upsert: false
        });

    if (error) throw error;

    return imagePath;
}
// ========================================
// CREATE MEMORY
// ========================================

export async function createMemory(memory) {

    const memoryId = memory.id || crypto.randomUUID();

    let imagePath = null;

    if (memory.image) {
        imagePath = await uploadImage(
            memory.image,
            memoryId
        );
    }

    const { data, error } = await supabase
        .from('memories')
        .insert({
            id: memoryId,
            type: memory.type,
            title: memory.title.trim(),
            content: memory.content.trim(),
            memory_date: memory.date || null,
            location: memory.location || null,
            author: memory.author || null,
            image_path: imagePath,
            surprise: memory.surprise ?? true,
            add_to_universe: memory.addToUniverse ?? false
        })
        .select()
        .single();

    if (error) throw error;

    return data;
}
// ========================================
// DISCOVER MEMORY
// ========================================

export async function discoverMemory(memoryId) {

    const { error } = await supabase
        .from('discoveries')
        .upsert(
            {
                memory_id: memoryId
            },
            {
                onConflict: 'user_id,memory_id',
                ignoreDuplicates: true
            }
        );

    if (error) throw error;
}
// ========================================
// UNIVERSE MEMORIES
// ========================================

export async function getUniverseMemories() {

    const { data, error } = await supabase
        .from('memories')
        .select('*')
        .or('type.eq.star,add_to_universe.eq.true')
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });

    if (error) throw error;

    return data;
}
/* =========================
   ALBUM MEMORIES
========================= */

export async function getAlbumMemories() {

    const { data, error } = await supabase
        .from('memories')
        .select('*')
        .eq('type', 'photo')
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });

    if (error) throw error;

    return data;
}
// ========================================
// POETRY MEMORIES
// ========================================

export async function getPoetryMemories() {

    const { data, error } = await supabase
        .from('memories')
        .select('*')
        .eq('type', 'poetry')
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });

    if (error) throw error;

    return data;
}
/* =========================
   CINEMATIC INTRODUCTION
========================= */

export async function hasSeenIntro() {

    const { data, error } = await supabase
        .from('profiles')
        .select('intro_seen')
        .single();

    if (error) throw error;

    return data.intro_seen;

}


export async function markIntroSeen() {

    const { error } = await supabase
        .rpc('mark_intro_seen');

    if (error) throw error;

}
