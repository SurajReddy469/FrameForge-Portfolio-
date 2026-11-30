"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Check, X } from "lucide-react";
import { MotionConfig } from "framer-motion";
import {
  addItem,
  decodeCart,
  emptyCart,
  finishName,
  setQuantity,
  COUPON,
  CURRENCIES,
  type Cart,
  type Currency,
  type Finish,
  type Receipt,
} from "@/lib/shop";
const KEY = "soniq.cart.v1";
export const RECEIPT_KEY = "soniq.receipt.v1";
const ACCESSORIES_KEY = "soniq.accessories.v1";
const CURRENCY_KEY = "soniq.currency.v1";
const THEME_KEY = "soniq.theme.v1";

export type Theme = "dark" | "light";

type Store = {
  cart: Cart;
  ready: boolean;
  drawer: boolean;
  setDrawer: (v: boolean) => void;
  finish: Finish;
  setFinish: (id: Finish) => void;
  add: (id: Finish, n: number) => void;
  change: (id: Finish, n: number) => void;
  coupon: (v: boolean) => void;
  complete: (r: Receipt) => void;
  receipt: Receipt | null;
  toast: (s: string) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  accessories: string[];
  toggleAccessory: (id: string) => void;
  clearAccessories: () => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
};
const StoreContext = createContext<Store | null>(null);
function storedCart() {
  try {
    return decodeCart(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {
    return emptyCart;
  }
}
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [finish, setFinish] = useState<Finish>("black");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [message, setMessage] = useState("");
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [accessories, setAccessories] = useState<string[]>([]);
  const [theme, setThemeState] = useState<Theme>("light");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = useRef<Cart>(emptyCart);
  useEffect(() => {
    const sync = () => {
      live.current = storedCart();
      setCart(live.current);
      try {
        const storedCur = localStorage.getItem(CURRENCY_KEY) as Currency;
        if (storedCur && storedCur in CURRENCIES) {
          setCurrencyState(storedCur);
        }
        const storedAcc = JSON.parse(localStorage.getItem(ACCESSORIES_KEY) ?? "[]");
        if (Array.isArray(storedAcc)) {
          setAccessories(storedAcc);
        }
        const storedTheme = localStorage.getItem(THEME_KEY) as Theme;
        if (storedTheme === "light" || storedTheme === "dark") {
          setThemeState(storedTheme);
          document.documentElement.setAttribute("data-theme", storedTheme);
        } else {
          setThemeState("light");
          document.documentElement.setAttribute("data-theme", "light");
        }
      } catch {}
    };
    sync();
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY || e.key === null) sync();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    try {
      localStorage.setItem(THEME_KEY, t);
      document.documentElement.setAttribute("data-theme", t);
    } catch {}
  }, []);
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
        document.documentElement.setAttribute("data-theme", next);
      } catch {}
      return next;
    });
  }, []);
  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(CURRENCY_KEY, c);
    } catch {}
  }, []);
  const toggleAccessory = useCallback((id: string) => {
    setAccessories((prev) => {
      const next = prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id];
      try {
        localStorage.setItem(ACCESSORIES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);
  const clearAccessories = useCallback(() => {
    setAccessories([]);
    try {
      localStorage.removeItem(ACCESSORIES_KEY);
    } catch {}
  }, []);
  const update = useCallback((fn: (current: Cart) => Cart) => {
    const next = fn(live.current);
    live.current = next;
    setCart(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* Memory cart remains usable. */
    }
  }, []);
  const toast = useCallback((s: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(s);
    timer.current = setTimeout(() => setMessage(""), 3400);
  }, []);
  const add = (id: Finish, n: number) => {
    const previous =
      live.current.items.find((i) => i.finish === id)?.quantity ?? 0;
    update((c) => addItem(c, id, n));
    setDrawer(true);
    toast(
      previous + n > 99
        ? "Maximum of 99 per finish reached."
        : finishName(id) + " added to your cart.",
    );
  };
  const complete = (r: Receipt) => {
    setReceipt(r);
    try {
      sessionStorage.setItem(RECEIPT_KEY, JSON.stringify(r));
    } catch {
      /* Use in-memory receipt when storage is unavailable. */
    }
    update(() => emptyCart);
    clearAccessories();
    setDrawer(false);
  };
  const change = (id: Finish, n: number) => {
    update((c) => setQuantity(c, id, n));
    if (!n) toast(finishName(id) + " removed.");
  };
  return (
    <MotionConfig reducedMotion="user">
      <StoreContext.Provider
        value={{
          cart,
          ready,
          drawer,
          setDrawer,
          finish,
          setFinish,
          add,
          change,
          coupon: (on) => update((c) => ({ ...c, code: on ? COUPON : "" })),
          complete,
          receipt,
          toast,
          currency,
          setCurrency,
          accessories,
          toggleAccessory,
          clearAccessories,
          theme,
          setTheme,
          toggleTheme,
        }}
      >
        {children}
        <div
          className={"toast " + (message ? "shown" : "")}
          role="status"
          aria-live="polite"
        >
          {message && (
            <>
              <Check size={16} />
              {message}
              <button
                aria-label="Dismiss notification"
                onClick={() => setMessage("")}
              >
                <X size={15} />
              </button>
            </>
          )}
        </div>
      </StoreContext.Provider>
    </MotionConfig>
  );
}
export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("StoreProvider is required.");
  return store;
}
