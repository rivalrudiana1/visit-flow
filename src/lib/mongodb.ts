import { MongoClient, type Db } from "mongodb";

const DEFAULT_DB = "visit_flow";

type MongoGlobal = typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
  _mongoIndexesPromise?: Promise<void>;
};

const globalForMongo = globalThis as MongoGlobal;

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }
  return uri;
}

export async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("entities").createIndex({ id: 1 }, { unique: true }),
    db.collection("entities").createIndex({ segment: 1, name: 1 }),
    db.collection("activities").createIndex({ id: 1 }, { unique: true }),
    db
      .collection("activities")
      .createIndex({ segment: 1, status: 1, visitDate: 1 }),
  ]);
}

export async function getDb(): Promise<Db> {
  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(getMongoUri());
    globalForMongo._mongoClientPromise = client.connect();
  }

  const client = await globalForMongo._mongoClientPromise;
  const db = client.db(process.env.MONGODB_DB ?? DEFAULT_DB);

  if (!globalForMongo._mongoIndexesPromise) {
    globalForMongo._mongoIndexesPromise = ensureIndexes(db);
  }
  await globalForMongo._mongoIndexesPromise;

  return db;
}
