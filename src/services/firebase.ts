import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getDatabase,
  ref,
  set,
  get,
  update,
  onValue,
  off,
  runTransaction,
  DatabaseReference,
} from 'firebase/database';
import { GuessRecord } from '../types/index';
import { generateSecret } from '../utils/gameLogic';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDTxB8F3g8ZFp8ZjpPGjspOLN5OzF547uE',
  authDomain: 'guess-number-game-3108f.firebaseapp.com',
  databaseURL: 'https://guess-number-game-3108f-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'guess-number-game-3108f',
  storageBucket: 'guess-number-game-3108f.firebasestorage.app',
  messagingSenderId: '308618876077',
  appId: '1:308618876077:web:97310c9a1da670d23f2224',
};

// Initialize Firebase Realtime Database
export const app = getApps().length > 0 ? getApp() : initializeApp(FIREBASE_CONFIG);
export const rtdb = getDatabase(app);

// Unique player ID per browser window/tab
export function getMyPlayerId(): string {
  let id = sessionStorage.getItem('gtn_player_id');
  if (!id) {
    id = 'player_' + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem('gtn_player_id', id);
  }
  return id;
}

// Generate unique 4-character alphanumeric room code (uppercase A-Z, 0-9)
export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export interface FirstFinisherData {
  role: 'creator' | 'opponent';
  guessCount: number;
}

export interface RoomPlayerData {
  id: string;
  nickname: string;
  inLobby: boolean;
  secret?: string;
  secretReady: boolean;
  guesses?: GuessRecord[];
}

export interface RoomData {
  code: string;
  createdAt: number;
  status: 'waiting' | 'lobby' | 'secret_entry' | 'playing' | 'ended' | 'abandoned';
  gameType?: 'duel' | 'race';
  sharedSecret?: string;
  creator: RoomPlayerData;
  opponent?: RoomPlayerData | null;
  currentTurn: 'creator' | 'opponent';
  winner?: 'creator' | 'opponent' | 'draw' | null;
  firstFinisher?: FirstFinisherData | null;
  winTimestamp?: number | null;
  leftPlayerId?: string | null;
  rematch?: {
    creator?: boolean;
    opponent?: boolean;
  };
  nudge?: {
    timestamp: number;
    from: 'creator' | 'opponent';
    id: string;
  } | null;
}

// Create a new room in Firebase
export async function createRoomInFirebase(
  code: string,
  nickname: string,
  gameType: 'duel' | 'race' = 'duel',
): Promise<{ success: boolean; error?: string; code?: string }> {
  const playerId = getMyPlayerId();
  const cleanedCode = code.trim().toUpperCase();
  const roomPath = `rooms/${cleanedCode}`;
  const roomRef = ref(rtdb, roomPath);
  const isRace = gameType === 'race';

  const initialRoom: RoomData = {
    code: cleanedCode,
    createdAt: Date.now(),
    status: 'waiting',
    gameType,
    creator: {
      id: playerId,
      nickname: (nickname || 'Player').trim(),
      inLobby: isRace ? true : false,
      secretReady: isRace ? true : false,
    },
    opponent: null,
    currentTurn: 'creator',
    winner: null,
    firstFinisher: null,
    winTimestamp: null,
    leftPlayerId: null,
    nudge: null,
  };

  // Only assign sharedSecret for race mode (do NOT include undefined keys in Firebase set)
  if (isRace) {
    initialRoom.sharedSecret = generateSecret();
  }

  try {
    console.log(`[Firebase Create] Writing room "${cleanedCode}" to path: ${roomPath}`);
    await set(roomRef, initialRoom);

    // Read back verification: verify room was actually written before returning success
    const verifySnap = await get(roomRef);
    if (!verifySnap.exists() || verifySnap.val()?.code !== cleanedCode) {
      console.error(`[Firebase Create] Read-back verification failed at ${roomPath}`);
      return { success: false, error: 'Database write verification failed. Please try again.' };
    }

    console.log(`[Firebase Create] Room "${cleanedCode}" successfully written and verified in Firebase.`);
    return { success: true, code: cleanedCode };
  } catch (err: any) {
    console.error(`[Firebase Create] Error writing to ${roomPath}:`, err);
    return { success: false, error: err?.message || 'Failed to create room in database.' };
  }
}

// Join an existing room in Firebase
export async function joinRoomInFirebase(
  code: string,
  nickname: string,
): Promise<{ success: boolean; error?: string; room?: RoomData }> {
  const playerId = getMyPlayerId();
  const cleanedCode = code.trim().toUpperCase();
  const roomPath = `rooms/${cleanedCode}`;
  console.log(`[Firebase Join] Looking up path: ${roomPath}, code searched: "${cleanedCode}"`);

  try {
    const roomRef = ref(rtdb, roomPath);
    const snap = await get(roomRef);

    if (!snap.exists()) {
      console.warn(`[Firebase Join] Room NOT found at path: ${roomPath}. Database URL: ${FIREBASE_CONFIG.databaseURL}`);
      return {
        success: false,
        error: `Room "${cleanedCode}" not found (checked path: ${roomPath}). Please verify the code.`,
      };
    }

    const room: RoomData = snap.val();

    // Creator cannot join their own room
    if (room.creator && room.creator.id === playerId) {
      return { success: false, error: 'You cannot join your own room.' };
    }

    // Room is full if opponent already exists with different ID
    if (room.opponent && room.opponent.id !== playerId) {
      return { success: false, error: 'Room is full.' };
    }

    const isRace = room.gameType === 'race';

    // Join as opponent
    const opponentData: RoomPlayerData = {
      id: playerId,
      nickname: (nickname || 'Friend').trim(),
      inLobby: true,
      secretReady: isRace ? true : false,
    };

    const updates: Record<string, any> = {
      opponent: opponentData,
    };

    if (isRace) {
      // Race auto-starts when the second player joins: creator and joiner both go to 'playing' together
      updates.status = 'playing';
    }

    await update(ref(rtdb, roomPath), updates);
    console.log(`[Firebase Join] Successfully joined room at ${roomPath} (mode: ${room.gameType || 'duel'})`);
    return { success: true, room };
  } catch (err: any) {
    console.error(`[Firebase Join] Error connecting to ${roomPath}:`, err);
    return { success: false, error: err?.message || 'Failed to connect to room.' };
  }
}

// Creator enters lobby
export async function enterLobbyAsCreator(code: string): Promise<void> {
  await update(ref(rtdb, `rooms/${code}`), {
    'creator/inLobby': true,
    status: 'lobby',
  });
}

// Submit secret for player
export async function submitSecretToFirebase(
  code: string,
  role: 'creator' | 'opponent',
  secret: string,
): Promise<void> {
  const updates: Record<string, any> = {
    [`${role}/secret`]: secret,
    [`${role}/secretReady`]: true,
  };
  await update(ref(rtdb, `rooms/${code}`), updates);

  // Check if both secrets are ready
  const snap = await get(ref(rtdb, `rooms/${code}`));
  if (snap.exists()) {
    const room: RoomData = snap.val();
    if (room.creator?.secretReady && room.opponent?.secretReady) {
      await update(ref(rtdb, `rooms/${code}`), {
        status: 'playing',
      });
    }
  }
}

// Submit guess in duel or race
export async function submitGuessToFirebase(
  code: string,
  role: 'creator' | 'opponent',
  newGuesses: GuessRecord[],
  isWin: boolean,
  isRaceMode: boolean = false,
): Promise<void> {
  const cleanedCode = code.trim().toUpperCase();
  const roomRef = ref(rtdb, `rooms/${cleanedCode}`);

  if (isRaceMode) {
    const myCount = newGuesses.length;
    const otherRole = role === 'creator' ? 'opponent' : 'creator';

    await runTransaction(roomRef, (currentData: RoomData | null) => {
      if (!currentData) return currentData;
      if (!currentData[role]) currentData[role] = {} as any;
      currentData[role]!.guesses = newGuesses;

      const otherGuesses = currentData[otherRole]?.guesses || [];
      const otherCount = otherGuesses.length;
      const existingFinisher = currentData.firstFinisher;

      if (isWin) {
        if (!existingFinisher) {
          // This player is the first to solve in myCount guesses!
          if (otherCount >= myCount) {
            // Opponent has already made >= myCount guesses without solving: this player wins immediately!
            currentData.winner = role;
            currentData.status = 'ended';
            currentData.winTimestamp = Date.now();
          } else {
            // Opponent has made fewer guesses: record first finisher, opponent gets up to myCount guesses
            currentData.firstFinisher = {
              role,
              guessCount: myCount,
            };
          }
        } else {
          // Opponent finished first in existingFinisher.guessCount.
          // This player also solved!
          if (myCount < existingFinisher.guessCount) {
            // Solved in fewer guesses: this player wins!
            currentData.winner = role;
            currentData.status = 'ended';
            currentData.winTimestamp = Date.now();
          } else if (myCount === existingFinisher.guessCount) {
            // Solved in exact same guess count: TIE / DRAW!
            currentData.winner = 'draw';
            currentData.status = 'ended';
            currentData.winTimestamp = Date.now();
          }
        }
      } else {
        // Non-winning guess
        if (existingFinisher && existingFinisher.role !== role) {
          // Opponent finished first in existingFinisher.guessCount.
          // This player just made their myCount-th guess without solving.
          if (myCount >= existingFinisher.guessCount) {
            // Reached/exhausted allowed guesses without solving: first finisher wins!
            currentData.winner = existingFinisher.role;
            currentData.status = 'ended';
            currentData.winTimestamp = Date.now();
          }
        }
      }

      return currentData;
    });
    return;
  }

  // Duel mode: turn-based
  const updates: Record<string, any> = {
    [`${role}/guesses`]: newGuesses,
  };

  const otherRole = role === 'creator' ? 'opponent' : 'creator';
  if (isWin) {
    updates.winner = role;
    updates.winTimestamp = Date.now();
    updates.status = 'ended';
  } else {
    updates.currentTurn = otherRole;
  }

  await update(roomRef, updates);
}

// Send Nudge in Duel or Race
export async function sendNudgeInFirebase(
  code: string,
  role: 'creator' | 'opponent',
): Promise<void> {
  const cleanedCode = code.trim().toUpperCase();
  await update(ref(rtdb, `rooms/${cleanedCode}`), {
    nudge: {
      timestamp: Date.now(),
      from: role,
      id: Math.random().toString(36).slice(2, 9),
    },
  });
}

// Request / accept rematch in the SAME room with the SAME opponent
export async function requestRematchInFirebase(
  code: string,
  role: 'creator' | 'opponent',
): Promise<void> {
  const cleanedCode = code.trim().toUpperCase();
  const roomRef = ref(rtdb, `rooms/${cleanedCode}`);
  const snap = await get(roomRef);
  if (!snap.exists()) return;
  const room: RoomData = snap.val();

  const otherRole = role === 'creator' ? 'opponent' : 'creator';
  const otherAccepted = Boolean(room.rematch?.[otherRole]);

  if (otherAccepted) {
    if (room.gameType === 'race') {
      // Race rematch: generate a NEW shared secret, clear firstFinisher and guesses, start playing immediately
      await update(roomRef, {
        status: 'playing',
        sharedSecret: generateSecret(),
        winner: null,
        firstFinisher: null,
        winTimestamp: null,
        nudge: null,
        currentTurn: 'creator',
        rematch: null,
        'creator/guesses': null,
        'opponent/guesses': null,
      });
    } else {
      // Duel mode: reset round state in the same room for secret setup
      await update(roomRef, {
        status: 'secret_entry',
        winner: null,
        firstFinisher: null,
        winTimestamp: null,
        nudge: null,
        currentTurn: 'creator',
        rematch: null,
        'creator/secret': null,
        'creator/secretReady': false,
        'creator/guesses': null,
        'opponent/secret': null,
        'opponent/secretReady': false,
        'opponent/guesses': null,
      });
    }
  } else {
    // This player requested rematch — waiting for opponent to accept
    await update(roomRef, {
      [`rematch/${role}`]: true,
    });
  }
}

// Leave room / forfeit
export async function leaveRoomInFirebase(code: string): Promise<void> {
  const playerId = getMyPlayerId();
  try {
    await update(ref(rtdb, `rooms/${code}`), {
      status: 'abandoned',
      leftPlayerId: playerId,
    });
  } catch {
    // Ignore if already deleted
  }
}

// Live listener for room changes
export function subscribeToRoom(
  code: string,
  onData: (data: RoomData | null) => void,
): () => void {
  const roomRef: DatabaseReference = ref(rtdb, `rooms/${code}`);
  const callback = (snap: any) => {
    if (snap.exists()) {
      onData(snap.val() as RoomData);
    } else {
      onData(null);
    }
  };
  onValue(roomRef, callback);
  return () => {
    off(roomRef, 'value', callback);
  };
}
