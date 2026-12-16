import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.resolve(__dirname, '../../data-store.json');

const DEFAULT_STORE = {
  users: [],
  encryptedChats: [],
  bookings: [],
};

function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), 'utf8');
      return structuredClone(DEFAULT_STORE);
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    return { ...structuredClone(DEFAULT_STORE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export const localStore = {
  findUserByEmail(email) {
    const store = readStore();
    return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  },
  findUserById(id) {
    const store = readStore();
    return store.users.find((u) => u._id === id) || null;
  },
  createUser(userDoc) {
    const store = readStore();
    const created = {
      _id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ...userDoc,
      createdAt: new Date().toISOString(),
    };
    store.users.push(created);
    writeStore(store);
    return created;
  },
  listEncryptedChats(userId) {
    const store = readStore();
    return store.encryptedChats
      .filter((c) => c.userId === userId)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  },
  saveEncryptedChat(chatDoc) {
    const store = readStore();
    const now = new Date().toISOString();
    if (chatDoc._id) {
      const idx = store.encryptedChats.findIndex(
        (c) => c._id === chatDoc._id && c.userId === chatDoc.userId
      );
      if (idx !== -1) {
        store.encryptedChats[idx] = { ...store.encryptedChats[idx], ...chatDoc, updatedAt: now };
        writeStore(store);
        return store.encryptedChats[idx];
      }
    }
    const created = {
      _id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ...chatDoc,
      createdAt: now,
      updatedAt: now,
    };
    store.encryptedChats.push(created);
    writeStore(store);
    return created;
  },
  deleteEncryptedChat(id, userId) {
    const store = readStore();
    const before = store.encryptedChats.length;
    store.encryptedChats = store.encryptedChats.filter((c) => !(c._id === id && c.userId === userId));
    writeStore(store);
    return store.encryptedChats.length < before;
  },
  listBookings(userId) {
    const store = readStore();
    return store.bookings
      .filter((b) => b.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  createBooking(bookingDoc) {
    const store = readStore();
    const created = {
      _id: `bk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ...bookingDoc,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    store.bookings.push(created);
    writeStore(store);
    return created;
  },
};
