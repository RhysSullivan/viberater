/**
 * Database module - Legacy callback-based API
 * Simulates async database operations with callbacks
 */

type Callback<T> = (error: Error | null, result?: T) => void;

export interface DbRecord {
  id: string;
  [key: string]: unknown;
}

export interface InsertResult {
  insertedId: string;
}

export interface UpdateResult {
  modifiedCount: number;
}

export interface DeleteResult {
  deletedCount: number;
}

/**
 * Finds a document by ID in a collection
 */
export function findById(
  collection: string,
  id: string,
  callback: Callback<DbRecord>
): void {
  setTimeout(() => {
    callback(null, { id, collection, createdAt: new Date().toISOString() });
  }, 10);
}

/**
 * Finds multiple documents by a query
 */
export function findMany(
  collection: string,
  query: Record<string, unknown>,
  callback: Callback<DbRecord[]>
): void {
  setTimeout(() => {
    callback(null, [
      { id: "1", ...query, collection },
      { id: "2", ...query, collection },
    ]);
  }, 10);
}

/**
 * Inserts a document into a collection
 */
export function insertOne(
  collection: string,
  _data: Record<string, unknown>,
  callback: Callback<InsertResult>
): void {
  setTimeout(() => {
    const insertedId = `${collection}-${Date.now()}`;
    callback(null, { insertedId });
  }, 10);
}

/**
 * Updates a document in a collection
 */
export function updateOne(
  _collection: string,
  _id: string,
  _data: Record<string, unknown>,
  callback: Callback<UpdateResult>
): void {
  setTimeout(() => {
    callback(null, { modifiedCount: 1 });
  }, 10);
}

/**
 * Deletes a document from a collection
 */
export function deleteOne(
  _collection: string,
  _id: string,
  callback: Callback<DeleteResult>
): void {
  setTimeout(() => {
    callback(null, { deletedCount: 1 });
  }, 10);
}

/**
 * Counts documents in a collection matching a query
 */
export function countDocuments(
  _collection: string,
  _query: Record<string, unknown>,
  callback: Callback<number>
): void {
  setTimeout(() => {
    callback(null, 42);
  }, 10);
}
