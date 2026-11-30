import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  Users,
  IndianRupee,
  ShoppingCart,
  Download,
} from "lucide-react";
import { api, demo } from "./api";
import { useShop } from "./state";
import { Crumbs, ErrorLine, Modal, Empty } from "./ui";
import { currency, stages } from "../shared/commerce";
const tabs = [
  "Overview",
  "Products",
  "Categories",
  "Orders",
  "Customers",
  "Coupons",
  "Banners",
  "Subscriptions",
  "Reviews",
  "Inventory",
  "Messages",
];
const source = { Customers: "users", Overview: "orders" };
const editable = ["Products", "Categories", "Coupons", "Banners"];
const productDefault = {
  name: "",
  id: "",
  category: "vegetables",
  unit: "1 pc",
  price: 1,
  mrp: 1,
  stock: 1,
  description: "",
  image: "/images/catalog/category-vegetables.webp",
  rating: 0,
  reviewCount: 0,
  tag: "",
};
const defaults = {
  Products: productDefault,
  Categories: {
    name: "",
    id: "",
    image: "/images/catalog/category-vegetables.webp",
  },
  Coupons: { id: "", percent: 10, min: 199, max: 100, active: true },
  Banners: { id: "home", text: "" },
};
const numberFields = [
  "price",
  "mrp",
  "stock",
  "rating",
  "reviewCount",
  "percent",
  "min",
  "max",
];
export default function Admin() {
  const s = useShop(),
    [data, setData] = useState(null),
    [tab, setTab] = useState("Overview"),
    [edit, setEdit] = useState(null),
    [del, setDel] = useState(null),
    [search, setSearch] = useState(""),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const key = source[tab] || tab.toLowerCase();
  async function reload() {
    setData(await api("/admin"));
  }
  useEffect(() => {
    if (s.user?.role === "admin") reload().catch((e) => setErr(e.message));
  }, [s.user?.id]);
  async function act(fn) {
    setErr("");
    setBusy(true);
    try {
      await fn();
      await reload();
      await s.refresh();
      s.toast("Store updated");
      setEdit(null);
      setDel(null);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!s.user || s.user.role !== "admin")
    return (
      <main className="container page">
        <Empty
          title="Store manager sign-in"
          to="/login?next=/admin"
          label="Sign in as manager"
        >
          The store dashboard requires an administrator account.
        </Empty>
      </main>
    );
  const entries = (data?.[key] || []).filter((row) =>
    [row.name, row.email, row.id, row.plan, row.status, row.productId].some(
      (v) =>
        String(v || "")
          .toLowerCase()
          .includes(search.toLowerCase()),
    ),
  );
  const orders = data?.orders || [],
    revenue = orders
      .filter((o) => o.paymentStatus === "Paid" || o.status === "Delivered")
      .reduce((a, o) => a + o.total, 0);
  function report() {
    const cols = [
      "Order",
      "Created",
      "Status",
      "Payment",
      "Subtotal",
      "Discount",
      "Delivery",
      "Total",
    ];
    const rows = orders.map((o) => [
      o.id,
      o.createdAt,
      o.status,
      o.paymentStatus,
      o.subtotal,
      o.discount,
      o.delivery,
      o.total,
    ]);
    const blob = new Blob(
      [
        [cols, ...rows]
          .map((r) =>
            r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
          )
          .join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "freshbasket-sales.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const totals = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.now() - (6 - i) * 86400000)
      .toISOString()
      .slice(0, 10);
    return {
      date,
      total: orders
        .filter(
          (o) =>
            o.createdAt.startsWith(date) && o.status !== "Awaiting payment",
        )
        .reduce((a, o) => a + o.total, 0),
    };
  });
  const max = Math.max(1, ...totals.map((t) => t.total));
  return (
    <main className="container page dashboard">
      <Crumbs current="Store management" />
      <div className="page-head">
        <h1>Store dashboard</h1>
        <button className="btn secondary" onClick={report}>
          <Download size={15} />
          Sales report
        </button>
      </div>
      <div className="admin-tabs">
        {tabs.map((v) => (
          <button
            key={v}
            className={v === tab ? "active" : ""}
            onClick={() => {
              setTab(v);
              setSearch("");
              setErr("");
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <ErrorLine text={err} />
      {!data ? (
        <p>Loading store data…</p>
      ) : tab === "Overview" ? (
        <>
          <div className="stat-grid">
            {[
              [IndianRupee, "Collected revenue", currency(revenue)],
              [ShoppingCart, "Total orders", orders.length],
              [
                Users,
                "Customers",
                data.users.filter((u) => u.role !== "admin").length,
              ],
              [Package, "Products", data.products.length],
            ].map(([Icon, label, value]) => (
              <div className="panel" key={label}>
                <Icon size={20} />
                <small>{label}</small>
                <b>{value}</b>
              </div>
            ))}
          </div>
          <div className="two-col">
            <section className="panel">
              <h2>Sales over 7 days</h2>
              <p>Confirmed order value</p>
              <div className="chart">
                {totals.map((t) => (
                  <div key={t.date}>
                    <b>{currency(t.total)}</b>
                    <i
                      style={{
                        height: Math.max(2, (t.total / max) * 84) + "px",
                      }}
                    />
                    <small>{t.date.slice(5)}</small>
                  </div>
                ))}
              </div>
            </section>
            <section className="panel">
              <h2>Low-stock alerts</h2>
              {data.products
                .filter((p) => p.stock < 12)
                .slice(0, 6)
                .map((p) => (
                  <div className="admin-row" key={p.id}>
                    <b>{p.name}</b>
                    <span>{p.stock} left</span>
                  </div>
                ))}
              {!data.products.some((p) => p.stock < 12) && (
                <p>All products have at least 12 packs.</p>
              )}
            </section>
          </div>
          <section className="panel">
            <h2>Recent orders</h2>
            {orders.length ? (
              [...orders]
                .reverse()
                .slice(0, 5)
                .map((o) => (
                  <div className="admin-row" key={o.id}>
                    <span>
                      #{o.id.slice(0, 8)} · {o.status}
                    </span>
                    <b>{currency(o.total)}</b>
                  </div>
                ))
            ) : (
              <p>Orders will appear here after checkout.</p>
            )}
          </section>
        </>
      ) : (
        <section className="panel">
          <div className="section-head">
            <h2>
              {tab} <small>({entries.length})</small>
            </h2>
            {editable.includes(tab) && (
              <button
                className="btn"
                onClick={() =>
                  setEdit({ value: { ...defaults[tab] }, fresh: true })
                }
              >
                <Plus size={15} />{" "}
                {tab === "Banners" ? "Set banner" : "Add new"}
              </button>
            )}
          </div>
          <input
            className="admin-search"
            aria-label={"Search " + tab}
            placeholder={"Search " + tab.toLowerCase()}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="admin-list">
            {!entries.length && <p>No matching records.</p>}
            {[...entries]
              .sort((a, b) =>
                String(b.createdAt || "").localeCompare(a.createdAt || ""),
              )
              .map((row) => (
                <div className="admin-record" key={row.id}>
                  {row.image && <img src={row.image} alt="" />}
                  <div className="row-grow">
                    <b>{row.name || row.text || row.email || row.id}</b>
                    <small>
                      {tab === "Products"
                        ? row.category +
                          " · " +
                          currency(row.price) +
                          " · " +
                          row.stock +
                          " in stock"
                        : tab === "Orders"
                          ? row.address.name +
                            " · " +
                            row.address.line +
                            " · " +
                            row.status +
                            " · " +
                            currency(row.total)
                          : tab === "Customers"
                            ? row.email +
                              " · " +
                              row.role +
                              " · " +
                              (row.disabled ? "Suspended" : "Active")
                            : tab === "Coupons"
                              ? row.percent +
                                "% · Minimum " +
                                currency(row.min) +
                                " · " +
                                (row.active ? "Active" : "Inactive")
                              : tab === "Reviews"
                                ? row.productId +
                                  " · " +
                                  row.rating +
                                  " ★ · " +
                                  row.text
                                : tab === "Subscriptions"
                                  ? row.status + " · " + row.next
                                  : tab === "Messages"
                                    ? row.email + " · " + row.message
                                    : tab === "Inventory"
                                      ? row.productId +
                                        " · " +
                                        row.delta +
                                        " units · " +
                                        row.reason
                                      : row.id}
                    </small>
                  </div>
                  <div className="actions">
                    {editable.includes(tab) && (
                      <>
                        <button
                          aria-label={"Edit " + (row.name || row.id)}
                          onClick={() =>
                            setEdit({ value: { ...row }, fresh: false })
                          }
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          aria-label={"Delete " + (row.name || row.id)}
                          onClick={() => setDel(row)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                    {tab === "Orders" &&
                      stages.includes(row.status) &&
                      row.status !== "Delivered" && (
                        <button
                          disabled={busy}
                          className="text-button"
                          onClick={() =>
                            act(() =>
                              api("/admin/orders/" + row.id, "PATCH", {
                                status: stages[stages.indexOf(row.status) + 1],
                              }),
                            )
                          }
                        >
                          Mark {stages[stages.indexOf(row.status) + 1]}
                        </button>
                      )}
                    {tab === "Customers" && row.role !== "admin" && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          act(() =>
                            api("/admin/users/" + row.id, "PATCH", {
                              disabled: !row.disabled,
                            }),
                          )
                        }
                      >
                        {row.disabled ? "Restore" : "Suspend"}
                      </button>
                    )}
                    {tab === "Reviews" && (
                      <>
                        <button
                          disabled={busy}
                          onClick={() =>
                            act(() =>
                              api("/admin/reviews/" + row.id, "PATCH", {
                                approved: !row.approved,
                              }),
                            )
                          }
                        >
                          {row.approved ? "Unpublish" : "Approve"}
                        </button>
                        <button
                          aria-label="Delete review"
                          onClick={() => setDel(row)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                    {tab === "Subscriptions" && row.status === "Active" && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          act(() =>
                            api("/admin/subscriptions/" + row.id, "PATCH", {
                              status: "Cancelled",
                            }),
                          )
                        }
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}
      {edit && (
        <Modal
          title={(edit.fresh ? "Add " : "Edit ") + tab.toLowerCase()}
          onClose={() => setEdit(null)}
        >
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              const value = { ...edit.value };
              for (const f of numberFields)
                if (f in value) value[f] = Number(value[f]);
              if (
                edit.fresh &&
                tab !== "Banners" &&
                data[key].some((r) => r.id === value.id)
              ) {
                setErr("This ID already exists.");
                return;
              }
              act(() =>
                api(
                  "/admin/" + key + "/" + encodeURIComponent(value.id),
                  "PUT",
                  value,
                ),
              );
            }}
          >
            {Object.keys(defaults[tab]).map((f) => (
              <label key={f}>
                {f === "id"
                  ? "Unique ID"
                  : f === "mrp"
                    ? "MRP"
                    : f.charAt(0).toUpperCase() + f.slice(1)}
                {f === "category" ? (
                  <select
                    value={edit.value[f]}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        value: { ...edit.value, [f]: e.target.value },
                      })
                    }
                  >
                    {data.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                ) : f === "active" ? (
                  <input
                    type="checkbox"
                    checked={edit.value.active}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        value: { ...edit.value, active: e.target.checked },
                      })
                    }
                  />
                ) : (
                  <input
                    required={f !== "tag"}
                    value={edit.value[f] ?? ""}
                    type={numberFields.includes(f) ? "number" : "text"}
                    step={f === "rating" ? "0.1" : "any"}
                    readOnly={f === "id" && (!edit.fresh || tab === "Banners")}
                    pattern={f === "id" ? "[a-zA-Z0-9_-]+" : undefined}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        value: { ...edit.value, [f]: e.target.value },
                      })
                    }
                  />
                )}
              </label>
            ))}
            {"image" in edit.value && !demo && (
              <label>
                Upload product photograph
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (e) => {
                    const f = e.target.files[0];
                    if (!f) return;
                    setBusy(true);
                    try {
                      const sign = await api("/uploads/sign", "POST", {});
                      const { cloud, ...fields } = sign;
                      const form = new FormData();
                      Object.entries(fields).forEach(([k, v]) =>
                        form.append(k, v),
                      );
                      form.append("file", f);
                      const res = await fetch(
                        "https://api.cloudinary.com/v1_1/" +
                          cloud +
                          "/image/upload",
                        { method: "POST", body: form },
                      );
                      const upload = await res.json();
                      if (!res.ok) throw Error("Image upload failed.");
                      setEdit({
                        ...edit,
                        value: { ...edit.value, image: upload.secure_url },
                      });
                    } catch (e) {
                      setErr(e.message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
            )}
            <ErrorLine text={err} />
            <button className="btn" disabled={busy}>
              Save changes
            </button>
          </form>
        </Modal>
      )}
      {del && (
        <Modal title="Delete this record?" onClose={() => setDel(null)}>
          <p>{del.name || del.id} will be removed from the store.</p>
          <ErrorLine text={err} />
          <div className="actions">
            <button className="btn secondary" onClick={() => setDel(null)}>
              Keep record
            </button>
            <button
              disabled={busy}
              className="btn"
              onClick={() =>
                act(() => api("/admin/" + key + "/" + del.id, "DELETE"))
              }
            >
              Delete record
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
