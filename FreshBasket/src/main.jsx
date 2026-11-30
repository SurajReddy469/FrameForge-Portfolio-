import React, { Suspense, lazy, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  HashRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import { State, useShop } from "./state";
import { Header, Footer, LocationModal, Empty } from "./ui";
import Home from "./Home";
import { Browse, Product, CategoriesPage } from "./Browse";
import { Cart, Checkout, Orders, OrderView } from "./Checkout";
import { Auth, Profile } from "./Account";
import { Smart, Subscriptions, Recipes } from "./Tools";
import Info from "./Info";
import "./style.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/dm-serif-display/latin-400.css";
import "@fontsource/dm-serif-display/latin-400-italic.css";
const Router = import.meta.env.VITE_API_BASE ? BrowserRouter : HashRouter;
const Admin = lazy(() => import("./Admin"));
function Loading() {
  return (
    <main className="container loading" aria-label="Loading groceries">
      <div />
      <section>
        {[1, 2, 3, 4].map((i) => (
          <i key={i} />
        ))}
      </section>
    </main>
  );
}
function App() {
  const s = useShop(),
    loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const slug = loc.pathname.split("/").filter(Boolean).at(-1);
    document.title =
      (slug
        ? slug.replaceAll("-", " ").replace(/^./, (x) => x.toUpperCase()) +
          " | "
        : "") + "FreshBasket";
  }, [loc.pathname]);
  return (
    <>
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content").focus();
        }}
      >
        Skip to content
      </a>
      <Header />
      <div tabIndex="-1" id="main-content">
        {!s.loaded ? (
          <Loading />
        ) : s.error ? (
          <div className="empty">
            <h2>We couldn’t load the market.</h2>
            <p>{s.error}</p>
            <button className="btn" onClick={s.load}>
              Try again
            </button>
          </div>
        ) : (
          <motion.div
            key={loc.pathname}
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16 }}
          >
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Browse />} />
                <Route path="/search" element={<Browse />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/category/:id" element={<Browse />} />
                <Route path="/product/:id" element={<Product />} />
                <Route path="/wishlist" element={<Browse />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/orders/:id" element={<OrderView />} />
                <Route
                  path="/confirmation/:id"
                  element={<OrderView confirm />}
                />
                {["login", "register", "forgot", "reset"].map((k) => (
                  <Route key={k} path={"/" + k} element={<Auth kind={k} />} />
                ))}
                <Route path="/profile" element={<Profile />} />
                <Route path="/recipes" element={<Recipes />} />
                <Route path="/smart" element={<Smart />} />
                <Route path="/subscriptions" element={<Subscriptions />} />
                <Route path="/admin" element={<Admin />} />
                {["about", "contact", "faq", "privacy", "terms"].map((k) => (
                  <Route key={k} path={"/" + k} element={<Info kind={k} />} />
                ))}
                <Route
                  path="*"
                  element={
                    <Empty
                      title="Page not found"
                      label="Back to the market"
                      to="/"
                    >
                      This FreshBasket page is unavailable.
                    </Empty>
                  }
                />
              </Routes>
            </Suspense>
          </motion.div>
        )}
      </div>
      <Footer />
      {s.modal === "location" && <LocationModal />}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <MotionConfig reducedMotion="user">
    <State>
      <Router>
        <App />
      </Router>
    </State>
  </MotionConfig>,
);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
