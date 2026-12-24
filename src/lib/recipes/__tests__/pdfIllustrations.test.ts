import { describe, it, expect, vi } from "vitest";
import { inlineIllustrations } from "../pdfIllustrations.js";

const img = (src: string) => `<img src="${src}" alt="" />`;

describe("inlineIllustrations", () => {
  it("intègre chaque dessin une seule fois et laisse les photos", async () => {
    const load = vi.fn(async () => '<svg fill="#fff"/>');
    const html = await inlineIllustrations(img("/ingredients/ail.svg") + img("https://img.test/a.png") + img("/ingredients/ail.svg"), load);
    expect(load).toHaveBeenCalledTimes(1);
    expect(html).toBe(img("data:image/svg+xml,%3Csvg%20fill%3D%22%23fff%22%2F%3E") + img("https://img.test/a.png") + img("data:image/svg+xml,%3Csvg%20fill%3D%22%23fff%22%2F%3E"));
  });

  it("garde le document intact si un dessin est illisible", async () => {
    const source = img("/ingredients/ail.svg");
    expect(await inlineIllustrations(source, async () => { throw new Error("404"); })).toBe(source);
  });
});
