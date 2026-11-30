import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { State } from "../src/state";
import { Header, ProductCard } from "../src/ui";
import { products } from "../shared/catalog";
import { Auth } from "../src/Account";
import { Cart, Checkout, OrderView } from "../src/Checkout";
import { useShop } from "../src/state";
function Harness() {
  const s = useShop();
  if (!s.loaded) return <p>Loading</p>;
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<ProductCard p={s.products[0]} />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/confirmation/:id" element={<OrderView confirm />} />
      </Routes>
    </>
  );
}
describe("FreshBasket shopping flow", () => {
  it("shops as a guest, merges the basket on sign-in and places a COD order", async () => {
    localStorage.clear();
    sessionStorage.clear();
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <State>
          <Harness />
        </State>
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", { name: "Add", exact: true }),
    );
    await user.click(screen.getByRole("link", { name: /My Cart/ }));
    await user.click(
      screen.getByRole("link", { name: "Continue to checkout" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Shopper", exact: true }),
    );
    await screen.findByRole("heading", { name: "Checkout" });
    await user.type(screen.getByLabelText("Mobile number"), "9876543210");
    await user.type(
      screen.getByLabelText("Street address"),
      "21 Market Street",
    );
    await user.click(screen.getByRole("button", { name: "Place order" }));
    await screen.findByRole("heading", { name: "Your order is confirmed." });
    expect(screen.getByText("Farm Fresh Strawberries")).toBeTruthy();
    expect(screen.getByText(/21 Market Street/)).toBeTruthy();
    const state = JSON.parse(localStorage.getItem("freshbasket-demo-v1"));
    expect(Object.values(state.orders)).toHaveLength(1);
    expect(Object.values(state.addresses)).toHaveLength(1);
    expect(state.products.strawberries.stock).toBe(products[0].stock - 1);
    expect(state.carts.shopper.items).toEqual([]);
  });
});
