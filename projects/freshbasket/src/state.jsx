import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { api, read, save } from "./api";
import { CheckCircle2, X } from "lucide-react";
const guest = () => ({
  cart: read("guest-cart", []),
  wishlist: read("guest-wishlist", []),
  user: null,
  orders: [],
  subscriptions: [],
  addresses: [],
});
const slice = createSlice({
  name: "shop",
  initialState: {
    ...guest(),
    products: [],
    categories: [],
    recipes: [],
    coupons: [],
    reviews: [],
    banner: "Free delivery on orders above ₹499",
    onlinePay: false,
    loaded: false,
    error: "",
  },
  reducers: { merge: (state, { payload }) => Object.assign(state, payload) },
});
const store = configureStore({ reducer: { shop: slice.reducer } });
const context = createContext(null);
export const useShop = () => useContext(context);
export function State({ children }) {
  return (
    <Provider store={store}>
      <Session>{children}</Session>
    </Provider>
  );
}
function Session({ children }) {
  const data = useSelector((s) => s.shop),
    dispatch = useDispatch();
  const [modal, setModal] = useState(null),
    [notice, setNotice] = useState(""),
    [pin, setPinState] = useState(() => read("pin", "560001")),
    [language, setLanguageState] = useState(() => read("lang", "English")),
    [history, setHistory] = useState(() => read("history", []));
  const queue = useRef(Promise.resolve()),
    timer = useRef();
  const merge = (p) => dispatch(slice.actions.merge(p));
  function toast(msg) {
    setNotice(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 3200);
  }
  async function load() {
    try {
      const catalog = await api("/catalog");
      let account = {};
      if (sessionStorage.getItem("fb-token")) {
        try {
          account = await api("/me/state");
        } catch (e) {
          sessionStorage.removeItem("fb-token");
          account = guest();
        }
      }
      merge({ ...catalog, ...account, loaded: true, error: "" });
    } catch (e) {
      merge({ error: e.message, loaded: true });
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function refresh() {
    const [catalog, account] = await Promise.all([
      api("/catalog"),
      store.getState().shop.user ? api("/me/state") : {},
    ]);
    merge({ ...catalog, ...account });
  }
  function persist(key, items) {
    merge({ [key]: items });
    if (store.getState().shop.user) {
      queue.current = queue.current
        .then(() => api("/me/" + key, "PUT", { items }))
        .catch((e) => toast(e.message));
    } else save("guest-" + key, items);
  }
  function quantity(id, qty) {
    const p = store.getState().shop.products.find((p) => p.id === id);
    if (!p || qty > p.stock || qty > 99) {
      toast("This quantity is unavailable.");
      return;
    }
    const items = store.getState().shop.cart.filter((l) => l.id !== id);
    if (qty > 0) items.push({ id, qty });
    persist("cart", items);
  }
  function addMany(ids) {
    const state = store.getState().shop,
      items = state.cart.map((x) => ({ ...x }));
    let added = 0;
    for (const id of ids) {
      const p = state.products.find((p) => p.id === id),
        l = items.find((l) => l.id === id);
      if (!p || (l?.qty || 0) >= Math.min(99, p.stock)) continue;
      if (l) l.qty++;
      else items.push({ id, qty: 1 });
      added++;
    }
    persist("cart", items);
    toast(
      added === 1
        ? "Added to your basket"
        : added
          ? added + " items added to your basket"
          : "No more stock available.",
    );
  }
  function wish(id) {
    const previous = store.getState().shop.wishlist;
    persist(
      "wishlist",
      previous.includes(id)
        ? previous.filter((v) => v !== id)
        : [...previous, id],
    );
    toast(
      previous.includes(id)
        ? "Removed from wishlist"
        : "Saved to your wishlist",
    );
  }
  async function signIn(path, body) {
    const result = await api("/auth/" + path, "POST", body);
    sessionStorage.setItem("fb-token", result.token);
    const state = await api("/me/state");
    const cart = state.cart.map((l) => ({ ...l }));
    for (const l of read("guest-cart", [])) {
      const p = data.products.find((p) => p.id === l.id);
      if (!p?.stock) continue;
      const old = cart.find((x) => x.id === l.id);
      if (old) old.qty = Math.min(p.stock, 99, old.qty + l.qty);
      else cart.push({ ...l, qty: Math.min(l.qty, p.stock) });
    }
    const wishlist = [
      ...new Set([...state.wishlist, ...read("guest-wishlist", [])]),
    ];
    await Promise.all([
      api("/me/cart", "PUT", { items: cart }),
      api("/me/wishlist", "PUT", { items: wishlist }),
    ]);
    save("guest-cart", []);
    save("guest-wishlist", []);
    merge({ ...state, cart, wishlist });
    toast("Welcome, " + state.user.name.split(" ")[0] + "!");
    return state.user;
  }
  async function logout() {
    await queue.current;
    try {
      await api("/auth/logout", "POST", {});
    } catch {}
    sessionStorage.removeItem("fb-token");
    merge(guest());
    toast("You’re signed out.");
  }
  const track = (id) => {
    const next = [id, ...history.filter((v) => v !== id)].slice(0, 35);
    setHistory(next);
    save("history", next);
  };
  useEffect(() => {
    document.documentElement.lang =
      { English: "en", हिन्दी: "hi", తెలుగు: "te" }[language] || "en";
  }, [language]);
  const setPin = (v) => {
    setPinState(v);
    save("pin", v);
  };
  const setLanguage = (v) => {
    setLanguageState(v);
    save("lang", v);
    document.documentElement.lang = { English: "en", हिन्दी: "hi", తెలుగు: "te" }[
      v
    ];
  };
  return (
    <context.Provider
      value={{
        ...data,
        modal,
        setModal,
        toast,
        pin,
        setPin,
        language,
        setLanguage,
        history,
        track,
        merge,
        quantity,
        addMany,
        wish,
        refresh,
        load,
        signIn,
        logout,
        persist,
        flush: () => queue.current,
      }}
    >
      {children}
      {notice && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {notice}
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
    </context.Provider>
  );
}
