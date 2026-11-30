import React from "react";
import { it, expect } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { State } from "../src/state";
import { Auth } from "../src/Account";
import Admin from "../src/Admin";
it("uses the manager dashboard to change inventory and display the low-stock alert", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/login?next=/admin"]}>
      <State>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </State>
    </MemoryRouter>,
  );
  await user.click(
    await screen.findByRole("button", { name: "Store manager" }),
  );
  await screen.findByText("Sales over 7 days");
  await user.click(
    screen.getByRole("button", { name: "Products", exact: true }),
  );
  await user.click(
    screen.getByRole("button", { name: "Edit Farm Fresh Strawberries" }),
  );
  const dialog = screen.getByRole("dialog");
  const stock = within(dialog).getByLabelText("Stock", { exact: true });
  await user.clear(stock);
  await user.type(stock, "4");
  await user.click(
    within(dialog).getByRole("button", { name: "Save changes" }),
  );
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(
    JSON.parse(localStorage.getItem("freshbasket-demo-v1")).products
      .strawberries.stock,
  ).toBe(4);
  await user.click(screen.getByRole("button", { name: "Overview" }));
  await screen.findByText("Low-stock alerts");
  expect(screen.getByText("Farm Fresh Strawberries")).toBeTruthy();
});
