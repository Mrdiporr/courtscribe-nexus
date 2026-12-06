import "@testing-library/jest-dom";
import "fake-indexeddb/auto";
import { vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";

type TestSession = NonNullable<Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']>;

function makeAuthResult(userId: string | null): Awaited<ReturnType<typeof supabase.auth.getSession>> {
  const session = userId ? ({ user: { id: userId } } as unknown as TestSession) : null;
  return { data: { session }, error: null };
}

const getSessionSpy = vi.spyOn(supabase.auth, "getSession").mockImplementation(async () => makeAuthResult("test-user"));

export function setTestAuthUser(userId: string | null) {
  getSessionSpy.mockImplementation(async () => makeAuthResult(userId));
}

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
