import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearSettings, getSettings, setSettings } from "@/lib/db/client";
import { defaultSettings } from "@/types/domain";

const mockDb = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
}));

vi.mock("idb", () => ({
  openDB: vi.fn().mockResolvedValue(mockDb),
}));

describe("db/client settings", () => {
  beforeEach(() => {
    // Clear call history and return values between tests.
    // openDB is called once (dbPromise is cached) so mockDb is always the same object.
    vi.clearAllMocks();
  });

  it("getSettings returns defaultSettings when nothing is stored", async () => {
    mockDb.get.mockResolvedValue(undefined);
    mockDb.put.mockResolvedValue(undefined);

    const result = await getSettings();

    expect(mockDb.get).toHaveBeenCalledWith("settings", "app");
    expect(mockDb.put).toHaveBeenCalledWith("settings", defaultSettings, "app");
    expect(result).toEqual(defaultSettings);
  });

  it("getSettings merges stored values over defaults", async () => {
    const stored = { ...defaultSettings, testerName: "Alice" };
    mockDb.get.mockResolvedValue(stored);

    const result = await getSettings();

    expect(result.testerName).toBe("Alice");
  });

  it("setSettings writes the provided settings to the store", async () => {
    const updated = { ...defaultSettings, testerName: "Bob" };
    mockDb.put.mockResolvedValue(undefined);

    await setSettings(updated);

    expect(mockDb.put).toHaveBeenCalledWith("settings", updated, "app");
  });

  it("clearSettings resets the store to defaultSettings", async () => {
    mockDb.put.mockResolvedValue(undefined);

    await clearSettings();

    expect(mockDb.put).toHaveBeenCalledWith("settings", defaultSettings, "app");
  });
});
