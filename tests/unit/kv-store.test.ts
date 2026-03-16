import { coerceStoredRecord } from "../../lib/storage/kv-store";

test("parses JSON strings returned from KV", () => {
  expect(coerceStoredRecord<{ id: string }>('{"id":"batch-1"}')).toEqual({ id: "batch-1" });
});

test("passes through object values returned from KV without reparsing", () => {
  expect(coerceStoredRecord<{ id: string }>({ id: "batch-1" })).toEqual({ id: "batch-1" });
});
