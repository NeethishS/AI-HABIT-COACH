/**
 * Supabase Client
 * Handles authentication and database operations
 */

import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('CRITICAL: Supabase environment variables are missing!');
    console.error('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl);
    console.error('NEXT_PUBLIC_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'Set' : 'Missing');
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ============= Authentication =============

export const auth = {
    /**
     * Sign up with email and password
     */
    async signUp(email, password, userData = {}) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: userData,
            },
        });

        if (error) throw error;
        return data;
    },

    /**
     * Sign in with email and password
     */
    async signIn(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;
        return data;
    },

    /**
     * Sign out
     */
    async signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    },

    /**
     * Get current user
     */
    async getCurrentUser() {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        return user;
    },

    /**
     * Get current session
     */
    async getSession() {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        return session;
    },

    /**
     * Listen to auth state changes
     */
    onAuthStateChange(callback) {
        return supabase.auth.onAuthStateChange(callback);
    },

    /**
     * Reset password
     */
    async resetPassword(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
    },

    /**
     * Update user
     */
    async updateUser(updates) {
        const { data, error } = await supabase.auth.updateUser(updates);
        if (error) throw error;
        return data;
    },
};

// ============= Database Operations =============

export const db = {
    /**
     * Get user profile
     */
    async getUserProfile(userId) {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Update user profile
     */
    async updateUserProfile(userId, updates) {
        const { data, error } = await supabase
            .from('users')
            .update(updates)
            .eq('id', userId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Get user settings
     */
    async getUserSettings(userId) {
        const { data, error } = await supabase
            .from('user_settings')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Update user settings
     */
    async updateUserSettings(userId, settings) {
        const { data, error } = await supabase
            .from('user_settings')
            .upsert({
                user_id: userId,
                ...settings,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Get user sessions
     */
    async getUserSessions(userId, limit = 10) {
        const { data, error } = await supabase
            .from('focus_sessions')
            .select('*')
            .eq('user_id', userId)
            .order('started_at', { ascending: false })
            .limit(limit);

        if (error) throw error;
        return data;
    },

    /**
     * Get user stats
     */
    async getUserStats(userId, days = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const { data, error } = await supabase
            .from('user_stats')
            .select('*')
            .eq('user_id', userId)
            .gte('date', startDate.toISOString().split('T')[0])
            .order('date', { ascending: true });

        if (error) throw error;
        return data;
    },

    /**
     * Get user streaks
     */
    async getUserStreaks(userId) {
        const { data, error } = await supabase
            .from('streaks')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error) throw error;
        return data;
    },
};

// ============= Real-time Subscriptions =============

export const realtime = {
    /**
     * Subscribe to session updates
     */
    subscribeToSessions(userId, callback) {
        return supabase
            .channel('sessions')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'focus_sessions',
                    filter: `user_id=eq.${userId}`,
                },
                callback
            )
            .subscribe();
    },

    /**
     * Subscribe to stats updates
     */
    subscribeToStats(userId, callback) {
        return supabase
            .channel('stats')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'user_stats',
                    filter: `user_id=eq.${userId}`,
                },
                callback
            )
            .subscribe();
    },

    /**
     * Unsubscribe from channel
     */
    unsubscribe(channel) {
        return supabase.removeChannel(channel);
    },
};

// Export default client
export default supabase;
