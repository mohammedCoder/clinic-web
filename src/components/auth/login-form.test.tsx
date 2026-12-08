import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "./login-form";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates email and password before submitting", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByText(/enter a valid clinic email/i)).toBeInTheDocument();
    expect(await screen.findByText(/at least 4 characters/i)).toBeInTheDocument();
  });

  it("redirects based on authenticated user role", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: {
              id: "u-doctor",
              name: "Dr. Omar",
              email: "doctor@clinic.local",
              role: "DOCTOR",
              branch: "Riyadh Central",
              active: true,
            },
          }),
          { status: 200 }
        )
      )
    );

    render(<LoginForm />);
    await user.type(screen.getByLabelText(/email/i), "doctor@clinic.local");
    await user.type(screen.getByLabelText(/password/i), "secret123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/appointments");
    });
  });
});
