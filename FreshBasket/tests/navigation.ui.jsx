import React from "react";
import { it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { State, useShop } from "../src/state";
import { Header, LocationModal } from "../src/ui";
import Home from "../src/Home";
import { Browse, Product } from "../src/Browse";
function Pages() {
  const s = useShop();
  if (!s.loaded) return null;
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/shop" element={<Browse />} />
      </Routes>
      {s.modal === "location" && <LocationModal />}
    </>
  );
}
it("checks delivery, finds groceries through autocomplete, saves a product and switches language", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <State>
        <Pages />
      </State>
    </MemoryRouter>,
  );
  await screen.findByRole("heading", { name: /Farm fresh/ });
  await user.click(screen.getByRole("button", { name: /Deliver to/ }));
  const d = screen.getByRole("dialog");
  const pin = within(d).getByLabelText("Delivery PIN code");
  await user.clear(pin);
  await user.type(pin, "000000");
  await user.click(
    within(d).getByRole("button", { name: "Use this location" }),
  );
  await within(d).findByRole("alert");
  await user.clear(pin);
  await user.type(pin, "500081");
  await user.click(
    within(d).getByRole("button", { name: "Use this location" }),
  );
  expect(
    screen.getByRole("button", { name: /Deliver to Madhapur/ }),
  ).toBeTruthy();
  await user.type(
    screen.getByRole("textbox", { name: "Search groceries" }),
    "Hass Avocado",
  );
  const suggestions = screen
    .getByRole("textbox", { name: "Search groceries" })
    .closest("form");
  await user.click(
    within(suggestions).getByRole("link", { name: /Hass Avocado/ }),
  );
  await screen.findByRole("heading", { name: "Hass Avocado" });
  await user.click(screen.getByRole("button", { name: "Save", exact: true }));
  expect(JSON.parse(localStorage.getItem("fb-guest-wishlist"))).toEqual([
    "avocado",
  ]);
  await user.click(screen.getByRole("button", { name: "English" }));
  await user.click(screen.getByRole("button", { name: "हिन्दी" }));
  expect(screen.getByRole("heading", { name: "हास एवोकाडो" })).toBeTruthy();
});
