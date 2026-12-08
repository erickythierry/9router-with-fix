import { describe, expect, it } from "vitest";
import { getCapabilitiesForModel } from "../../open-sse/providers/capabilities.js";
import { estimateInputTokens } from "../../open-sse/utils/usageTracking.js";

const base64 = "A".repeat(540000);

describe("deepseek-v4-1-flash-free capabilities", () => {
  it("reports vision so pasted images are not stripped", () => {
    const caps = getCapabilitiesForModel("venice-free", "deepseek-v4-1-flash-free");
    expect(caps.vision).toBe(true);
    expect(caps.contextWindow).toBe(524288);
  });
});

describe("estimateInputTokens with images", () => {
  it("does not count an OpenAI data URI as text", () => {
    const body = { messages: [{ role: "user", content: [
      { type: "text", text: "hi" },
      { type: "image_url", image_url: { url: `data:image/png;base64,${base64}` } },
    ] }] };
    expect(estimateInputTokens(body)).toBeLessThan(2000);
  });

  it("does not count Claude base64 inside a tool_result as text", () => {
    const body = { messages: [{ role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: [
      { type: "image", source: { type: "base64", media_type: "image/png", data: base64 } },
    ] }] }] };
    expect(estimateInputTokens(body)).toBeLessThan(2000);
  });

  it("still counts plain text", () => {
    expect(estimateInputTokens({ messages: [{ role: "user", content: "x".repeat(4000) }] })).toBeGreaterThanOrEqual(1000);
  });
});
