// @vitest-environment node

import { GET } from "../../app/api/datasets/route";

test("lists the built-in research dataset", async () => {
  const response = await GET();
  const payload = await response.json();

  expect(response.status).toBe(200);
  expect(payload.datasets).toEqual([
    expect.objectContaining({
      id: "research-10",
      title: "Research 10",
      sampleCount: 10,
      verdictCounts: {
        ALLOW: 4,
        REVIEW: 3,
        DENY: 3
      }
    })
  ]);
});
