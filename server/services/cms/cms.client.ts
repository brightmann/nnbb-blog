import { Client } from "@notionhq/client";
import { QueryDatabaseParameters } from "@notionhq/client/build/src/api-endpoints";
import { ExtendedRecordMap } from "notion-types";
import {
  formatNotionPageAttributes,
  isNonEmptyNonPartialNotionResponse,
} from "./cms.utils";
import { NotionDatabaseProperty } from "./cms.types";

// Notion blocks the default `got` user-agent used by notion-client, and `got`
// breaks when bundled by webpack. Fetch the public v3 API directly instead.
const NOTION_V3_BASE = "https://www.notion.so/api/v3";
const V3_HEADERS = {
  "Content-Type": "application/json",
  "user-agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

async function notionV3(endpoint: string, body: unknown): Promise<any> {
  const res = await fetch(`${NOTION_V3_BASE}/${endpoint}`, {
    method: "POST",
    headers: V3_HEADERS,
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Notion ${endpoint} failed: ${res.status}`);
  return res.json();
}

function getContentBlockIds(recordMap: any): string[] {
  return Object.keys(recordMap.block ?? {}).flatMap((key) => {
    const value = recordMap.block[key]?.value;
    return Array.isArray(value?.content) ? value.content : [];
  });
}

async function getPublicRecordMap(pageId: string): Promise<ExtendedRecordMap> {
  const chunk = await notionV3("loadPageChunk", {
    pageId,
    limit: 100,
    cursor: { stack: [] },
    chunkNumber: 0,
    verticalColumns: false,
  });

  const recordMap: any = {
    block: {},
    collection: {},
    collection_view: {},
    collection_query: {},
    notion_user: {},
    signed_urls: {},
    ...(chunk?.recordMap ?? {}),
  };
  if (!recordMap.block?.[pageId] && !Object.keys(recordMap.block).length) {
    throw new Error(`Notion page not found "${pageId}"`);
  }

  // Newer v3 responses wrap each record as { spaceId, value: { value: Block } };
  // react-notion-x expects { role, value: Block }.
  for (const table of ["block", "collection", "collection_view", "notion_user"]) {
    const entries = recordMap[table] ?? {};
    for (const key of Object.keys(entries)) {
      const entry = entries[key];
      while (entry?.value?.value) entry.value = entry.value.value;
      if (entry && !entry.role) entry.role = "reader";
    }
  }

  for (;;) {
    const missing = getContentBlockIds(recordMap).filter(
      (id) => !recordMap.block[id]
    );
    if (!missing.length) break;
    const more = await notionV3("syncRecordValues", {
      requests: missing
        .slice(0, 100)
        .map((id) => ({ table: "block", id, version: -1 })),
    });
    recordMap.block = { ...recordMap.block, ...(more?.recordMap?.block ?? {}) };
  }

  const fileRequests = Object.keys(recordMap.block).flatMap((key) => {
    const value = recordMap.block[key]?.value;
    if (
      value &&
      ["pdf", "audio", "image", "video", "file"].includes(value.type)
    ) {
      const source = value.properties?.source?.[0]?.[0];
      if (source && typeof source === "string" && !source.startsWith("http")) {
        return [{ permissionRecord: { table: "block", id: value.id }, url: source }];
      }
      if (source?.includes("secure.notion-static.com")) {
        return [{ permissionRecord: { table: "block", id: value.id }, url: source }];
      }
    }
    return [];
  });
  if (fileRequests.length) {
    try {
      const { signedUrls } = await notionV3("getSignedFileUrls", {
        urls: fileRequests,
      });
      fileRequests.forEach((req, i) => {
        if (signedUrls?.[i]) recordMap.signed_urls[req.permissionRecord.id] = signedUrls[i];
      });
    } catch (e) {
      console.warn("getSignedFileUrls failed", e);
    }
  }

  return recordMap as ExtendedRecordMap;
}

class ServerSideCmsClient {
  private notionApiClient: Client;

  constructor() {
    this.notionApiClient = new Client({
      auth: process.env.NOTION_API_INTEGRATION_SECRET,
    });
  }

  async getDatabaseEntries<T extends Record<string, NotionDatabaseProperty>>(
    databaseId: string | undefined,
    typeGuard: (value: Record<string, NotionDatabaseProperty>) => value is T
  ): Promise<T[]> {
    if (databaseId === undefined) throw new Error("No database id provided");

    const { results } = await this.notionApiClient.databases.query({
      database_id: databaseId,
    });

    if (results.length === 0) return [];

    if (isNonEmptyNonPartialNotionResponse(results)) {
      const entries: Record<string, NotionDatabaseProperty>[] = results.map(
        ({ id, properties }) => {
          return {
            ...formatNotionPageAttributes(properties),
            id,
          };
        }
      );

      return entries.filter(typeGuard);
    }

    throw new Error("Partial response returned by Notion API");
  }

  async getPageContent(
    databaseId: string | undefined,
    filter: QueryDatabaseParameters["filter"]
  ): Promise<ExtendedRecordMap> {
    if (databaseId === undefined) throw new Error("No database id provided");

    const { results } = await this.notionApiClient.databases.query({
      database_id: databaseId,
      filter,
    });

    const id = results[0]?.id;

    if (id === undefined) throw new Error("No Page Found");

    return await getPublicRecordMap(id);
  }
}

export const serverSideCmsClient = new ServerSideCmsClient();
