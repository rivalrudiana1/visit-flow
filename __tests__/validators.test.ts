import {
  activityIdSchema,
  activityQuerySchema,
  createActivitySchema,
  updateActivityStatusSchema,
} from "@/lib/validators";

const validActivity = {
  entityId: "ent-001",
  segment: "B2G",
  visitDate: "2026-03-02",
  salesName: "Budi Santoso",
};

describe("createActivitySchema", () => {
  it("accepts a valid activity", () => {
    expect(createActivitySchema.safeParse(validActivity).success).toBe(true);
  });

  it("rejects an invalid segment", () => {
    const result = createActivitySchema.safeParse({
      ...validActivity,
      segment: "B2C",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid or impossible date", () => {
    for (const visitDate of ["2026-3-02", "2026-02-30", "02-03-2026"]) {
      const result = createActivitySchema.safeParse({
        ...validActivity,
        visitDate,
      });
      expect(result.success).toBe(false);
    }
  });

  it("rejects a sales name shorter than 2 characters", () => {
    const result = createActivitySchema.safeParse({
      ...validActivity,
      salesName: "A",
    });
    expect(result.success).toBe(false);
  });
});

describe("updateActivityStatusSchema", () => {
  it("accepts VISITED and NOT_VISITED only", () => {
    expect(
      updateActivityStatusSchema.safeParse({ status: "VISITED" }).success,
    ).toBe(true);
    expect(
      updateActivityStatusSchema.safeParse({ status: "NOT_VISITED" }).success,
    ).toBe(true);
    expect(updateActivityStatusSchema.safeParse({ status: "DONE" }).success).toBe(
      false,
    );
  });
});

describe("activityIdSchema", () => {
  it("accepts generated ids and rejects URL manipulation", () => {
    expect(activityIdSchema.safeParse("act-001").success).toBe(true);
    expect(
      activityIdSchema.safeParse("act-550e8400-e29b-41d4-a716-446655440000")
        .success,
    ).toBe(true);
    expect(activityIdSchema.safeParse("../../etc/passwd").success).toBe(false);
    expect(activityIdSchema.safeParse("$ne").success).toBe(false);
  });
});

describe("activityQuerySchema", () => {
  it("rejects a from date after the to date", () => {
    const result = activityQuerySchema.safeParse({
      from: "2026-03-10",
      to: "2026-03-01",
    });
    expect(result.success).toBe(false);
  });
});
