import { tr } from "./locale";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  ListChecks,
  Wallet,
  ArrowRight,
  Plus,
  Clock,
  CalendarDays,
  Bookmark,
  Trash2,
} from "lucide-react";
import { useShop } from "./state";
import { Crumbs, Modal, ProductGrid, ErrorLine } from "./ui";
import { api, read, save } from "./api";
import {
  matchList,
  budgetBasket,
  currency,
  plans,
  planItems,
  deliveryDates,
} from "../shared/commerce";
import { AddressFields, addressFrom } from "./Checkout";
export function Smart() {
  const s = useShop(),
    [tab, setTab] = useState("Assistant"),
    [input, setInput] = useState(""),
    [result, setResult] = useState(null),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState(""),
    [lists, setLists] = useState(() => read("saved-lists", [])),
    [listName, setListName] = useState("");
  const saveList = (name, items) => {
    const clean = name.trim();
    if (!clean || !items.length) return;
    const next = [
      {
        id: crypto.randomUUID(),
        name: clean,
        items: items.map((i) => ({ id: i.id, qty: i.qty || 1 })),
        createdAt: new Date().toISOString(),
      },
      ...lists,
    ].slice(0, 12);
    setLists(next);
    save("saved-lists", next);
    setListName("");
    s.toast("Saved list “" + clean + "”");
  };
  async function run(q) {
    if (!q.trim()) return;
    setBusy(true);
    setErr("");
    try {
      if (tab === "Assistant") {
        const a = await api("/assistant", "POST", { query: q });
        setResult({
          items: s.products.filter((p) => a.ids.includes(p.id)),
          message: a.message,
          source: a.mode,
        });
      } else if (tab === "Grocery list") {
        const { results, misses } = matchList(q, s.products);
        setResult({
          items: results,
          message:
            results.length +
            " items matched." +
            (misses.length ? " No match for " + misses.join(", ") + "." : ""),
        });
      } else {
        const budget = Number(q);
        if (!Number.isFinite(budget) || budget <= 0)
          throw Error("Enter a positive budget.");
        const items = budgetBasket(budget, s.products);
        setResult({
          items,
          message: items.length
            ? "Your product total is " +
              currency(items.reduce((a, p) => a + p.price, 0)) +
              " of " +
              currency(budget) +
              ". Delivery is calculated at checkout."
            : "No items fit this budget.",
        });
      }
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="container page">
      <Crumbs current={tr("Smart shopping")} />
      <h1>{tr("Smart shopping")}</h1>
      <div className="tabs">
        {[
          [Sparkles, "Assistant"],
          [ListChecks, "Grocery list"],
          [Wallet, "Budget basket"],
          [Bookmark, "Saved lists"],
        ].map(([Icon, n]) => (
          <button
            key={n}
            disabled={busy}
            className={tab === n ? "active" : ""}
            onClick={() => {
              setTab(n);
              setInput("");
              setResult(null);
              setErr("");
            }}
          >
            <Icon size={17} />
            {n}
          </button>
        ))}
      </div>
      <section className="soft-panel">
        <h2>
          {tab === "Assistant"
            ? tr("What’s on your shopping list?")
            : tab === "Grocery list"
              ? tr("Turn your list into a basket")
              : tab === "Budget basket"
                ? tr("Shop within your budget")
                : "Your saved shopping lists"}
        </h2>
        <p>
          {tab === "Assistant"
            ? "Ask about a product, plan a meal, or find groceries within a budget."
            : tab === "Grocery list"
              ? "Enter ingredients separated by commas or new lines."
              : tab === "Budget basket"
                ? "Enter your product budget in rupees to find a mix of essentials."
                : "Save your current basket as a reusable template for quick restocking."}
        </p>
        {tab === "Saved lists" ? (
          <form
            className="smart-input"
            onSubmit={(e) => {
              e.preventDefault();
              if (!s.cart.length)
                return setErr("Add items to your basket first to save a list.");
              saveList(listName, s.cart);
            }}
          >
            <input
              aria-label="List name"
              required
              maxLength="60"
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              placeholder="e.g. Monthly Staples or Smoothie Prep"
            />
            <button className="btn">
              <Bookmark size={16} />
              Save current basket ({s.cart.reduce((a, b) => a + b.qty, 0)})
            </button>
          </form>
        ) : (
          <form
            className="smart-input"
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
            }}
          >
          {tab === "Grocery list" ? (
            <textarea
              aria-label="Grocery list"
              required
              value={input}
              maxLength="900"
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tomatoes, rice, milk…"
            />
          ) : (
            <input
              aria-label={
                tab === "Assistant"
                  ? "Ask the shopping assistant"
                  : "Budget in rupees"
              }
              required
              value={input}
              type={tab === "Budget basket" ? "number" : "text"}
              min={1}
              maxLength="900"
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                tab === "Assistant" ? "Help me plan a paneer dinner…" : "₹500"
              }
            />
          )}
          <button disabled={busy} className="btn">
            {busy
              ? "Finding products…"
              : tab === "Assistant"
                ? tr("Ask assistant")
                : tr("Find products")}
            <ArrowRight size={16} />
          </button>
        </form>
        )}
        {tab === "Assistant" && (
          <div className="chips">
            {[
              "Plan a quick dinner",
              "Groceries under ₹300",
              "Find strawberries",
            ].map((q) => (
              <button
                disabled={busy}
                key={q}
                onClick={() => {
                  setInput(q);
                  run(q);
                }}
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <ErrorLine text={err} />
      </section>
      {tab === "Saved lists" && (
        <section className="home-section">
          {!lists.length ? (
            <p className="empty-note">
              No saved lists yet. Add items to your basket and save a template
              above.
            </p>
          ) : (
            <div className="saved-lists">
              {lists.map((l) => {
                const resolved = l.items
                  .map((i) => ({
                    ...i,
                    p: s.products.find((x) => x.id === i.id),
                  }))
                  .filter((i) => i.p);
                const total = resolved.reduce(
                  (sum, i) => sum + i.p.price * i.qty,
                  0,
                );
                return (
                  <article className="panel history-card" key={l.id}>
                    <h3>{l.name}</h3>
                    <p>
                      {resolved.length} products · {currency(total)}
                    </p>
                    <div className="actions">
                      <button
                        className="btn secondary"
                        onClick={() =>
                          s.addMany(resolved.map((i) => i.p.id))
                        }
                      >
                        <Plus size={15} />
                        Add all to basket
                      </button>
                      <button
                        className="text-button"
                        onClick={() => {
                          const next = lists.filter((x) => x.id !== l.id);
                          setLists(next);
                          save("saved-lists", next);
                          s.toast("List removed");
                        }}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
      {result && (
        <section className="home-section">
          <div className="section-head">
            <h2>{result.source || "Your basket suggestion"}</h2>
            {result.items.length > 0 && (
              <button
                className="btn"
                onClick={() => s.addMany(result.items.map((p) => p.id))}
              >
                <Plus size={16} />
                {tr("Add all")}
              </button>
            )}
          </div>
          <p>{result.message}</p>
          <ProductGrid products={result.items} />
        </section>
      )}
    </main>
  );
}
export function Recipes() {
  const s = useShop(),
    [r, setR] = useState(null);
  return (
    <main className="container page">
      <Crumbs current="Recipes" />
      <h1>{tr("Recipe explorer")}</h1>
      <p>Choose a recipe and shop its ingredients together.</p>
      <div className="recipe-grid">
        {s.recipes.map((recipe) => (
          <button
            key={recipe.id}
            className="recipe-card"
            onClick={() => setR(recipe)}
          >
            <img src={recipe.image} alt={recipe.name} />
            <div>
              <span className="eyebrow">
                <Clock size={13} />
                {recipe.minutes} MINUTES
              </span>
              <h2>{recipe.name}</h2>
              <p>{recipe.description}</p>
              <b className="text-button">
                {tr("View recipe")}
                <ArrowRight size={15} />
              </b>
            </div>
          </button>
        ))}
      </div>
      {r && (
        <Modal title={r.name} onClose={() => setR(null)}>
          <p>
            {r.minutes} minutes · Serves {r.servings || 2}
          </p>
          <h3>{tr("Ingredients")}</h3>
          <ul className="ingredient-list">
            {r.ingredients.map((id) => {
              const p = s.products.find((p) => p.id === id);
              return (
                <li key={id}>
                  {p?.name || "Unavailable product"} · {p?.unit}
                </li>
              );
            })}
          </ul>
          <h3>{tr("Preparation")}</h3>
          <ol className="steps">
            {r.steps.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <button
            className="btn full"
            disabled={r.ingredients.some(
              (id) => !s.products.find((p) => p.id === id)?.stock,
            )}
            onClick={() => {
              s.addMany(r.ingredients);
              setR(null);
            }}
          >
            {tr("Add all ingredients")}
            <Plus size={16} />
          </button>
        </Modal>
      )}
    </main>
  );
}
export function Subscriptions() {
  const s = useShop(),
    nav = useNavigate(),
    [plan, setPlan] = useState(null),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const start = deliveryDates()[0];
  return (
    <main className="container page">
      <Crumbs current={tr("Weekly baskets")} />
      <h1>{tr("Weekly grocery baskets")}</h1>
      <p>
        Choose your weekly selection. Pay on delivery at the prices in effect
        for each order.
      </p>
      <div className="plan-grid">
        {plans.map((p) => {
          const items = planItems(p, s.products),
            list = items.map((l) => s.products.find((v) => v.id === l.id)),
            active = s.subscriptions.some(
              (x) => x.plan === p.id && x.status === "Active",
            );
          return (
            <article key={p.id} className="plan-card">
              <div className={"tint-" + p.categories[0]}>
                <img
                  src={"/images/catalog/category-" + p.categories[0] + ".webp"}
                  alt={p.name}
                />
              </div>
              <div>
                <span className="eyebrow">
                  <CalendarDays size={13} /> WEEKLY DELIVERY
                </span>
                <h2>{p.name}</h2>
                <p>{list.map((v) => v.name).join(", ")}</p>
                <b>
                  {currency(list.reduce((a, v) => a + v.price, 0))}{" "}
                  <small>current basket price</small>
                </b>
                <button
                  disabled={active || items.length !== p.count}
                  className="btn full"
                  onClick={() => {
                    if (!s.user) return nav("/login?next=/subscriptions");
                    setPlan(p);
                    setErr("");
                  }}
                >
                  {active ? "Subscribed" : tr("Choose this basket")}{" "}
                  <ArrowRight size={16} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {s.subscriptions.length > 0 && (
        <section className="home-section">
          <h2>{tr("My subscriptions")}</h2>
          {s.subscriptions.map((sub) => (
            <div className="panel address-row" key={sub.id}>
              <div className="row-grow">
                <b>{sub.name}</b>
                <p>
                  {sub.status} · Next scheduled date {sub.next}
                </p>
              </div>
              {sub.status === "Active" && (
                <button
                  disabled={busy}
                  className="text-button"
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await api("/subscriptions/" + sub.id, "DELETE");
                      await s.refresh();
                      s.toast("Subscription cancelled");
                    } catch (e) {
                      setErr(e.message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {tr("Cancel subscription")}
                </button>
              )}
            </div>
          ))}
        </section>
      )}
      <ErrorLine text={err} />
      {plan && (
        <Modal title={plan.name} onClose={() => setPlan(null)}>
          <form
            className="fields"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              setBusy(true);
              setErr("");
              try {
                await api("/subscriptions", "POST", {
                  plan: plan.id,
                  address: addressFrom(f),
                  start: f.get("start"),
                });
                await s.refresh();
                setPlan(null);
                s.toast("Weekly basket scheduled");
              } catch (e) {
                setErr(e.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <AddressFields
              value={s.addresses[0] || { name: s.user.name }}
              pin={s.pin}
            />
            <label>
              {tr("First delivery")}
              <input
                type="date"
                name="start"
                min={start}
                defaultValue={start}
                required
              />
            </label>
            <p>
              Weekly cash-on-delivery orders. ₹29 delivery on orders below ₹499.
              Cancel future deliveries from this page.
            </p>
            <ErrorLine text={err} />
            <button className="btn" disabled={busy}>
              {tr("Confirm weekly subscription")}
            </button>
          </form>
        </Modal>
      )}
    </main>
  );
}
