import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import App from "../App";
import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { store } from "../store";

vi.stubGlobal(
  "fetch",
  vi.fn(() =>
    Promise.resolve({
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: () =>
        Promise.resolve({
          status: "ok",
          service: "kitchenmind-api",
          version: "0.1.0",
          database: { engine: "sqlite3", connected: true },
          active_modules: ["accounts"],
        }),
    })
  )
);

describe("KitchenMind Phase 1 UI", () => {
  it("renders landing page with hero imagery and zero blue palette classes", async () => {
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </Provider>
    );

    expect(
      screen.getByRole("heading", { name: /predictive kitchen ops/i })
    ).toBeInTheDocument();
    expect(await screen.findAllByText(/API Online/i)).not.toHaveLength(0);
    expect(container.innerHTML).toContain("/images/kitchen-hero.jpg");
    expect(container.innerHTML).not.toMatch(
      /bg-blue-|text-blue-|border-blue-|bg-indigo-|bg-sky-|bg-cyan-/
    );
  });

  it("validates empty login submission cleanly", async () => {
    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </Provider>
    );

    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/enter both/i);
  });

  it("validates mismatched passwords on registration form", async () => {
    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </Provider>
    );

    await user.type(screen.getByLabelText(/full name/i), "Elena Rostova");
    await user.type(screen.getByLabelText(/email address/i), "elena@bistro.test");
    await user.type(screen.getByLabelText(/^password$/i), "StrongPass#123");
    await user.type(screen.getByLabelText(/confirm password/i), "DifferentPass#123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/do not match/i);
  });

  it("redirects unauthenticated access to /dashboard onto /login", () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <App />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText(/Sign in to your kitchen/i)).toBeInTheDocument();
  });
});
