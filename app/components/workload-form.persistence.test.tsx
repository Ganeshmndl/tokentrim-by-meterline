import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import WorkloadForm from "./workload-form";
import { workloadDraftFormSchema } from "@/lib/workload-schema";

const storageKey = "tokentrim-workloads";
const savedWorkload = {
  provider: "Anthropic",
  model: "Claude 3.7 Sonnet",
  requestsPerMonth: "50000",
  averageInputTokens: "1200",
  averageOutputTokens: "400",
  taskType: "Chat",
  qualityRequirement: "Good enough is fine",
  repeatedPrefixShare: "25",
  batchableShare: "40",
};

function storedWorkloadCount() {
  const savedValue: unknown = JSON.parse(
    window.localStorage.getItem(storageKey) ?? "null",
  );
  const parsed = workloadDraftFormSchema.safeParse(savedValue);
  return parsed.success ? parsed.data.workloads.length : 0;
}

function storedRequestsPerMonth() {
  const savedValue: unknown = JSON.parse(
    window.localStorage.getItem(storageKey) ?? "null",
  );
  const parsed = workloadDraftFormSchema.safeParse(savedValue);
  return parsed.success ? parsed.data.workloads[0]?.requestsPerMonth : undefined;
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem(
    storageKey,
    JSON.stringify({ workloads: [savedWorkload] }),
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("workload form persistence", () => {
  it("restores a saved draft before writing on mount", async () => {
    const savedValue = JSON.stringify({ workloads: [savedWorkload] });
    const setItem = vi.spyOn(Storage.prototype, "setItem");

    render(<WorkloadForm />);

    await waitFor(() => {
      expect(screen.getByLabelText(/Requests per month/)).toHaveProperty(
        "value",
        "50000",
      );
    });

    expect(screen.getByLabelText(/Provider/)).toHaveProperty(
      "value",
      "Anthropic",
    );
    expect(screen.getByLabelText(/Model/)).toHaveProperty(
      "value",
      "Claude 3.7 Sonnet",
    );
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(setItem).toHaveBeenLastCalledWith(storageKey, savedValue);
  });

  it("persists field edits and added or removed workload lines", async () => {
    render(<WorkloadForm />);

    await waitFor(() => {
      expect(storedWorkloadCount()).toBe(1);
    });

    fireEvent.change(screen.getByLabelText(/Requests per month/), {
      target: { value: "80000" },
    });
    await waitFor(() => {
      expect(storedRequestsPerMonth()).toBe("80000");
    });

    fireEvent.click(screen.getByRole("button", { name: "Add workload" }));
    await waitFor(() => {
      expect(storedWorkloadCount()).toBe(2);
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Remove workload 2" }),
    );
    await waitFor(() => {
      expect(storedWorkloadCount()).toBe(1);
    });
  });
});
