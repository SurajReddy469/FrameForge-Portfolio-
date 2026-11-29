import { describe, expect, it, vi } from "vitest";
import {
  render,
  screen,
  within,
  waitFor,
  fireEvent,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { StoreProvider } from "@/components/store";
import { CartDrawer, Header, Footer } from "@/components/chrome";
import { Checkout, Confirmation } from "@/components/checkout";
import { Hero, ProductShop } from "@/components/product";
import { FAQ, Reviews } from "@/components/community";
const replace = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ replace, prefetch: vi.fn() }),
}));
function shop(children: ReactNode) {
  return render(<StoreProvider>{children}</StoreProvider>);
}
const stored = () => JSON.parse(localStorage.getItem("soniq.cart.v1")!);

describe("shopping experience", () => {
  it("updates photos and quantities, persists finishes, applies and removes coupons, and empties the drawer", async () => {
    const user = userEvent.setup();
    const app = shop(
      <>
        <Header />
        <Hero />
        <ProductShop />
        <CartDrawer />
      </>,
    );
    await user.click(
      screen.getByRole("button", { name: "Open cart, 0 items" }),
    );
    expect(screen.getByText("Your cart is empty.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Close cart" }));
    await user.click(screen.getByRole("button", { name: "Next finish" }));
    expect(
      screen.getByLabelText("Arctic Silver").getAttribute("aria-pressed"),
    ).toBe("true");
    await user.click(
      screen.getByRole("button", { name: "Show rear cushion view" }),
    );
    expect(
      screen
        .getByAltText("Arctic Silver X1 Pro, rear cushion view")
        .getAttribute("src"),
    ).toContain("silver-side");
    await user.click(
      screen.getByRole("button", { name: "Increase Product quantity" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Add to Cart" }),
    );
    let drawer = within(screen.getByRole("dialog"));
    expect(drawer.getAllByText("$498").length).toBeGreaterThan(0);
    await user.click(
      drawer.getByRole("button", { name: "Decrease Arctic Silver quantity" }),
    );
    await user.click(
      drawer.getByRole("button", { name: "Increase Arctic Silver quantity" }),
    );
    await user.click(drawer.getByText("Add a discount code"));
    await user.type(drawer.getByLabelText("Discount code"), "bad");
    await user.click(drawer.getByRole("button", { name: "Apply" }));
    expect(
      drawer.getAllByText("This code is invalid. Try SONIQ10.").length,
    ).toBeGreaterThan(0);
    await user.clear(drawer.getByLabelText("Discount code"));
    await user.type(drawer.getByLabelText("Discount code"), "soniq10");
    await user.click(drawer.getByRole("button", { name: "Apply" }));
    expect(drawer.getByText("$448.20")).toBeTruthy();
    await user.click(
      drawer.getByRole("button", { name: "Remove" }),
    );
    expect(stored().code).toBe("");
    await user.click(drawer.getByRole("button", { name: "Close cart" }));
    await user.click(
      screen.getByRole("button", { name: "Sand Beige" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Buy Now" }),
    );
    expect(stored().items).toEqual([
      { finish: "silver", quantity: 2 },
      { finish: "beige", quantity: 1 },
    ]);
    app.unmount();
    shop(
      <>
        <Header />
        <CartDrawer />
      </>,
    );
    await user.click(
      screen.getByRole("button", { name: "Open cart, 3 items" }),
    );
    drawer = within(screen.getByRole("dialog"));
    await user.click(
      drawer.getByRole("button", { name: "Remove Arctic Silver" }),
    );
    await user.click(drawer.getByRole("button", { name: "Remove Sand Beige" }));
    expect(drawer.getByText("Your cart is empty.")).toBeTruthy();
  });
  it("validates sample shipping, calculates express delivery, confirms a simulated order and restores the receipt", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      "soniq.cart.v1",
      JSON.stringify({
        items: [{ finish: "beige", quantity: 2 }],
        code: "SONIQ10",
      }),
    );
    const app = shop(<Checkout />);
    await user.click(screen.getByRole("button", { name: "Place demo order" }));
    expect(
      (screen.getByLabelText("Full name") as HTMLInputElement).validity
        .valueMissing,
    ).toBe(true);
    expect(sessionStorage.getItem("soniq.receipt.v1")).toBeNull();
    await user.click(
      screen.getByRole("button", { name: "Use sample details" }),
    );
    await user.clear(screen.getByLabelText("Email address"));
    await user.type(screen.getByLabelText("Email address"), "invalid-address");
    expect(
      (screen.getByLabelText("Email address") as HTMLInputElement).validity
        .typeMismatch,
    ).toBe(true);
    await user.click(
      screen.getByRole("button", { name: "Use sample details" }),
    );
    await user.click(screen.getByRole("radio", { name: /Express shipping/ }));
    expect(screen.getByText("$463.20")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Place demo order" }));
    expect(
      screen
        .getByRole("button", { name: /Placing demo order/ })
        .hasAttribute("disabled"),
    ).toBe(true);
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith("/order-confirmation/"),
    );
    expect(stored().items).toEqual([]);
    expect(sessionStorage.getItem("soniq.receipt.v1")).not.toMatch(
      /alex|Studio Lane|example.com/i,
    );
    app.unmount();
    shop(<Confirmation />);
    expect(await screen.findByText("Demo order confirmed")).toBeTruthy();
    expect(screen.getByText("$463.20")).toBeTruthy();
  });
  it("recovers from corrupt saved cart and missing receipts", () => {
    localStorage.setItem("soniq.cart.v1", "broken");
    const app = shop(<Checkout />);
    expect(screen.getByText("Your cart is empty.")).toBeTruthy();
    app.unmount();
    shop(<Confirmation />);
    expect(screen.getByText("No demo order yet.")).toBeTruthy();
  });
  it("supports review filters, FAQ disclosure, mobile navigation and the demo newsletter", async () => {
    const user = userEvent.setup();
    shop(
      <>
        <Header />
        <Reviews />
        <FAQ />
        <Footer />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("navigation", { name: "Mobile navigation" }),
    ).toBeNull();
    await user.selectOptions(
      screen.getByLabelText("Filter reviews by rating"),
      "4",
    );
    expect(screen.getByText("Ren Ellis")).toBeTruthy();
    expect(screen.queryByText("Maya Chen")).toBeNull();
    await user.selectOptions(
      screen.getByLabelText("Filter reviews by rating"),
      "2",
    );
    await user.click(screen.getByRole("button", { name: "Show all reviews" }));
    expect(screen.getByText("Maya Chen")).toBeTruthy();
    const q = screen.getByRole("button", { name: "How do returns work?" });
    await user.click(q);
    expect(q.getAttribute("aria-expanded")).toBe("true");
    await user.type(screen.getByLabelText("Email address"), "demo@example.com");
    await user.click(
      screen.getByRole("button", { name: "Subscribe to demo newsletter" }),
    );
    expect(localStorage.getItem("soniq.newsletter.v1")).toBe("joined");
  });
});
