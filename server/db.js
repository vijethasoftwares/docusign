import { MongoClient } from 'mongodb';
import { put } from '@vercel/blob';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let mongoDb = null;

export async function getDb() {
  if (!process.env.MONGODB_URI) return null;
  if (mongoDb) return mongoDb;
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  mongoDb = client.db();
  return mongoDb;
}

export async function readCollection(name, defaultVal = []) {
  const db = await getDb();
  if (db) {
    if (name === 'settings') {
      const doc = await db.collection('settings').findOne({ _id: 'global' });
      return doc ? doc.data : defaultVal;
    }
    const docs = await db.collection(name).find({}).toArray();
    if (name === 'folders' && docs.length === 0) return defaultVal;
    return name === 'folders' ? docs.map((d) => d.name) : docs;
  }

  const file = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultVal, null, 2));
    return defaultVal;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return defaultVal;
  }
}

export async function writeCollection(name, data) {
  const db = await getDb();
  if (db) {
    if (name === 'settings') {
      await db.collection('settings').updateOne(
        { _id: 'global' },
        { $set: { data } },
        { upsert: true }
      );
      return;
    }
    const col = db.collection(name);
    await col.deleteMany({});
    if (name === 'folders') {
      if (data.length > 0) {
        await col.insertMany(data.map((f) => ({ name: f })));
      }
    } else if (data.length > 0) {
      await col.insertMany(data);
    }
    return;
  }

  const file = path.join(DATA_DIR, `${name}.json`);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export async function storeImage(dataUrl, filename) {
  if (!dataUrl || !process.env.BLOB_READ_WRITE_TOKEN) {
    return dataUrl;
  }
  try {
    const base64 = dataUrl.split(',')[1];
    const mime = dataUrl.match(/data:(.*?);/)?.[1] || 'image/png';
    const buffer = Buffer.from(base64, 'base64');
    const blob = await put(filename, buffer, {
      access: 'public',
      contentType: mime,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return blob.url;
  } catch (err) {
    console.error('Vercel Blob upload failed, falling back to dataUrl:', err.message);
    return dataUrl;
  }
}
