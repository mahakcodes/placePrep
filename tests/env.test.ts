import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getEnv, resetEnvCache } from "../src/lib/env";

const originalAI_MOCK = process.env.AI_MOCK;
const originalGEMINI_MODEL = process.env.GEMINI_MODEL;
const originalEMBEDDING_DIM = process.env.EMBEDDING_DIM;

function setEnv(values: Record<string, string | undefined>): void {
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvCache();
}

describe("env", () => {
  beforeEach(() => {
    setEnv({
      AI_MOCK: undefined,
      GEMINI_MODEL: undefined,
      EMBEDDING_DIM: undefined,
    });
  });

  afterEach(() => {
    setEnv({
      AI_MOCK: originalAI_MOCK,
      GEMINI_MODEL: originalGEMINI_MODEL,
      EMBEDDING_DIM: originalEMBEDDING_DIM,
    });
  });

  it("treats AI_MOCK=false as false", () => {
    setEnv({ AI_MOCK: "false" });
    expect(getEnv().AI_MOCK).toBe(false);
  });

  it("treats AI_MOCK=true as true", () => {
    setEnv({ AI_MOCK: "true" });
    expect(getEnv().AI_MOCK).toBe(true);
  });

  it("defaults AI_MOCK to false when unset", () => {
    expect(getEnv().AI_MOCK).toBe(false);
  });

  it("defaults GEMINI_MODEL and EMBEDDING_DIM", () => {
    const env = getEnv();
    expect(env.GEMINI_MODEL).toBe("gemini-3.5-flash-lite");
    expect(env.EMBEDDING_DIM).toBe(768);
  });
});