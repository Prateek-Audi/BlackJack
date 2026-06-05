import { createClient } from '@supabase/supabase-js';
import type { Card, GamePhase, Player, RoundHistory } from '../types/game';

declare global {
    interface ImportMetaEnv {
        readonly VITE_SUPABASE_URL: string;
        readonly VITE_SUPABASE_ANON_KEY: string;
    }

    interface ImportMeta {
        readonly env: ImportMetaEnv;
    }
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn('Supabase environment variables are missing.');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface GameStateSnapshot {
    players: Player[];
    dealerHand: Card[];
    deck: Card[];
    gamePhase: GamePhase;
    currentPlayerIndex: number;
    roundNumber: number;
    roundHistory: RoundHistory[];
    logs: string[];
}

export interface GameSessionRecord {
    id: string;
    room_code: string;
    dealer_id: string | null;
    game_state: GameStateSnapshot;
    created_at: string;
    updated_at: string;
}

export function generateRoomCode(): string {
    return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export async function createGameSession(
    roomCode: string,
    dealerId: string,
    initialState: GameStateSnapshot
): Promise<GameSessionRecord | null> {
    const { data, error } = await supabase
        .from('game_sessions')
        .insert({
            room_code: roomCode,
            dealer_id: dealerId,
            game_state: initialState,
        })
        .select()
        .single();

    if (error) {
        console.error('createGameSession error', error);
        return null;
    }

    return data as GameSessionRecord | null;
}

export async function getGameSessionByCode(
    roomCode: string
): Promise<GameSessionRecord | null> {
    const { data, error } = await supabase
        .from('game_sessions')
        .select()
        .eq('room_code', roomCode)
        .single();

    if (error) {
        console.error('getGameSessionByCode error', error);
        return null;
    }

    return data as GameSessionRecord | null;
}

export async function updateGameSessionState(
    sessionId: string,
    gameState: GameStateSnapshot
): Promise<boolean> {
    const { error } = await supabase
        .from('game_sessions')
        .update({
            game_state: gameState,
            updated_at: new Date().toISOString(),
        })
        .eq('id', sessionId);

    if (error) {
        console.error('updateGameSessionState error', error);
        return false;
    }

    return true;
}

export function subscribeToGameSession(
    roomCode: string,
    callback: (session: GameSessionRecord) => void
) {
    const channel = supabase
        .channel(`game-session:${roomCode}`)
        .on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'game_sessions',
                filter: `room_code=eq.${roomCode}`,
            },
            (payload) => {
                if (payload.new) {
                    callback(payload.new as GameSessionRecord);
                }
            }
        )
        .subscribe();

    return () => {
        channel.unsubscribe();
    };
}