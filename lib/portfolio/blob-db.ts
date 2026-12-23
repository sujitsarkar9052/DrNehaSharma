import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { loadDb, parseDbFile, updateDb } from "./db";
import type { StoredDb } from "./db";

const CONTENT_PATH = "cms/portfolio.json";

export interface BlobDbTransport {
  read(): Promise<{ data: string; etag: string } | null>;
  write(data: string, etag: string | null): Promise<void>;
}

/** Do not use a local or temporary filesystem for CMS writes on Vercel. */
export function isBlobStorage(): boolean {
  return process.env.VERCEL === "1" || process.env.CMS_STORAGE === "blob";
}

export function createBlobDb(transport: BlobDbTransport, initial: () => StoredDb) {
  async function read() {
    const stored = await transport.read();
    if (!stored) return { db: structuredClone(initial()), isSeed: true, etag: null };
    return { db: parseDbFile(stored.data, CONTENT_PATH), isSeed: false, etag: stored.etag };
  }
  return {
    async load() {
      const { db, isSeed } = await read();
      return { db, isSeed };
    },
    async update<T>(mutate: (db: StoredDb) => T): Promise<T> {
      const { db, etag } = await read();
      const result = mutate(db);
      await transport.write(JSON.stringify(db), etag);
      return result;
    },
  };
}

const transport: BlobDbTransport = {
  async read() {
    try {
      const result = await get(CONTENT_PATH, { access: "private", useCache: false });
      if (!result) return null;
      if (result.statusCode !== 200) throw new Error("Unexpected content store response.");
      return { data: await new Response(result.stream).text(), etag: result.blob.etag };
    } catch (error) {
      console.error("[portfolio] Blob read failed:", error);
      throw new Error("Could not read content. Check the Vercel Blob storage connection.");
    }
  },
  async write(data, etag) {
    try {
      await put(CONTENT_PATH, data, {
        access: "private",
        contentType: "application/json",
        ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }),
      });
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) {
        throw new Error("Content changed while saving. Refresh and try again.");
      }
      console.error("[portfolio] Blob write failed:", error);
      throw new Error("Could not save changes. Check the Vercel Blob storage connection.");
    }
  },
};

const blobDb = createBlobDb(transport, () => loadDb().db);

export async function loadContentDb() {
  if (!isBlobStorage()) return loadDb();
  try {
    return await blobDb.load();
  } catch (error) {
    console.error("[portfolio] Blob read failed:", error);
    throw new Error("Could not read content. Check the Vercel Blob storage connection.");
  }
}

export async function updateContentDb<T>(mutate: (db: StoredDb) => T): Promise<T> {
  if (isBlobStorage()) return blobDb.update(mutate);
  return updateDb(mutate);
}
