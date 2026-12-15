import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "pesticideshop";

if (!uri) {
  throw new Error('Missing MONGODB_URI in .env.local (expected: MONGODB_URI=mongodb+srv://user:pass@host/pesticideshop?retryWrites=true&w=majority)');
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

if (!global._mongoClientPromise) {
  const client = new MongoClient(uri);
  global._mongoClientPromise = client.connect();
}

const clientPromise = global._mongoClientPromise;

export default clientPromise;

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
}

export async function getCollection<T extends object = Document>(name: string) {
  const db = await getDb();
  return db.collection<T>(name);
}
