import { describe, expect, it } from "vitest";
import { leadRequestSchema } from "./lead-schema";

describe("lead validation", () => {
  it("rejects bad email and accepts valid optional fields", () => {
    expect(leadRequestSchema.safeParse({
      email: "not-an-email",
      companyName: "Example",
      role: "Developer",
      spendBand: "$100-$1,000/month",
    }).success).toBe(false);

    expect(leadRequestSchema.parse({
      email: "person@example.com",
      companyName: "Example",
      role: "Developer",
      spendBand: "$100-$1,000/month",
      website: "",
    }).email).toBe("person@example.com");
  });
});
