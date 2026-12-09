(() => {
  const DATA = window.TASTEME_DATA;
  if (!DATA) return;
  const fmt = (n) => `${DATA.brand.currency}${Number(n).toLocaleString("en-IN")}`;

  // =====================================================
  // SHARED APP STATE (Persisted locally + synced to Supabase)
  // =====================================================
  const STORAGE_KEY = "tasteme_app_state_v1";
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
    catch { return {}; }
  })();

  const state = {
    activeSlot: "home",
    tableCode: saved.tableCode || null,      // e.g. "T05"
    cart: saved.cart || {},                // itemId -> qty
    activeOrder: saved.activeOrder || null,
    orderHistory: saved.orderHistory || [],
    waiterCalls: saved.waiterCalls || [],
    feedbackList: saved.feedbackList || [],
    user: saved.user || null,              // { id, name, email, dietaryPref, mode }
    config: saved.config || { ...DATA.integrations }
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tableCode: state.tableCode,
        cart: state.cart,
        activeOrder: state.activeOrder,
        orderHistory: state.orderHistory,
        waiterCalls: state.waiterCalls,
        feedbackList: state.feedbackList,
        user: state.user,
        config: state.config
      }));
    } catch {}
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("appToast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function getItemById(id) {
    return DATA.menuItems.find((m) => m.id === id) || DATA.signatureDishes.find((m) => m.id === id);
  }

  // =====================================================
  // SUPABASE & CLERK CLIENT LAYER
  // =====================================================
  let supaClient = null;
  let clerkInstance = null;

  function initSupabaseClient() {
    const url = (state.config.supabaseUrl || "").trim();
    const key = (state.config.supabaseAnonKey || "").trim();
    const pill = document.getElementById("supabaseConnPill");
    if (url && key && window.supabase && window.supabase.createClient) {
      try {
        supaClient = window.supabase.createClient(url, key);
        if (pill) pill.textContent = "Supabase Live Connected ✓";
        subscribeSupabaseOrders();
        return true;
      } catch (e) {
        console.warn("Supabase init error:", e);
      }
    }
    supaClient = null;
    if (pill) pill.textContent = "Local Sync Ready (Add keys for Live DB)";
    return false;
  }

  function subscribeSupabaseOrders() {
    if (!supaClient) return;
    try {
      supaClient
        .channel("orders-realtime")
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, (payload) => {
          if (state.activeOrder && payload.new && payload.new.order_code === state.activeOrder.order_code) {
            state.activeOrder.status = payload.new.status;
            persist();
            renderTrackOrder();
            showToast(`Kitchen update: ${payload.new.status.toUpperCase()}`);
          }
        })
        .subscribe();
    } catch {}
  }

  async function dbUpsertProfile(user) {
    if (!supaClient || !user) return;
    try {
      await supaClient.from("profiles").upsert({
        id: user.id,
        full_name: user.name,
        email: user.email,
        dietary_pref: user.dietaryPref || "Pure Veg",
        updated_at: new Date().toISOString()
      });
    } catch (e) { console.warn("Supabase profile upsert:", e); }
  }

  async function dbUpdateOrderPayment(orderCode, paymentStatus, paymentMethod, sessionId = null) {
    if (!supaClient) return;
    try {
      await supaClient
        .from("orders")
        .update({
          payment_status: paymentStatus,
          payment_method: paymentMethod,
          stripe_session_id: sessionId,
          paid_at: paymentStatus === "paid" ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        })
        .eq("order_code", orderCode);
    } catch (e) { console.warn("Supabase payment update:", e); }
  }

  async function dbInsertOrder(order) {
    if (!supaClient) return;
    try {
      await supaClient.from("orders").insert({
        order_code: order.order_code,
        user_id: state.user ? state.user.id : null,
        table_code: order.table_code,
        items: order.items,
        total_inr: order.total_inr,
        payment_method: order.payment_method,
        payment_status: order.payment_status || "unpaid",
        status: order.status
      });
    } catch (e) { console.warn("Supabase order insert:", e); }
  }

  async function dbUpdateOrderStatus(orderCode, status) {
    if (!supaClient) return;
    try {
      await supaClient.from("orders").update({ status, updated_at: new Date().toISOString() }).eq("order_code", orderCode);
    } catch (e) { console.warn("Supabase order update:", e); }
  }

  async function dbInsertWaiterCall(call) {
    if (!supaClient) return;
    try {
      await supaClient.from("waiter_calls").insert({
        user_id: state.user ? state.user.id : null,
        table_code: call.table_code,
        reason: call.reason,
        status: call.status
      });
    } catch (e) { console.warn("Supabase waiter call:", e); }
  }

  async function dbInsertFeedback(fb) {
    if (!supaClient) return;
    try {
      await supaClient.from("feedback").insert({
        user_id: state.user ? state.user.id : null,
        guest_name: fb.guest_name,
        table_code: fb.table_code,
        rating: fb.rating,
        category: fb.category,
        message: fb.message
      });
    } catch (e) { console.warn("Supabase feedback insert:", e); }
  }

  async function loadClerkIfConfigured() {
    const pk = (state.config.clerkPublishableKey || "").trim();
    if (!pk || !pk.startsWith("pk_")) return;
    // Dynamically load Clerk JS from standard Clerk CDN if not loaded
    if (!window.Clerk) {
      await new Promise((resolve) => {
        const s = document.createElement("script");
        s.async = true;
        s.crossOrigin = "anonymous";
        s.dataset.clerkPublishableKey = pk;
        s.src = "https://cdn.jsdelivr.net/npm/@clerk/clerk-js@5/dist/clerk.browser.js";
        s.onload = resolve;
        s.onerror = resolve;
        document.head.appendChild(s);
      });
    }
    if (window.Clerk) {
      try {
        clerkInstance = window.Clerk;
        await clerkInstance.load({ publishableKey: pk });
        if (clerkInstance.user) {
          state.user = {
            id: clerkInstance.user.id,
            name: clerkInstance.user.fullName || clerkInstance.user.firstName || "TasteMe Guest",
            email: clerkInstance.user.primaryEmailAddress ? clerkInstance.user.primaryEmailAddress.emailAddress : "",
            dietaryPref: state.user?.dietaryPref || "Pure Veg",
            mode: "clerk-live"
          };
          persist();
          dbUpsertProfile(state.user);
        }
        renderProfileSlot();
      } catch (e) {
        console.warn("Clerk load failed, using fallback auth:", e);
      }
    }
  }

  // =====================================================
  // 5-SLOT ROUTER (App-Wrappable SPA Navigation)
  // =====================================================
  function goToSlot(slotName) {
    state.activeSlot = slotName;
    document.querySelectorAll(".slot-view").forEach((sec) => {
      const match = sec.dataset.slot === slotName;
      sec.hidden = !match;
      sec.classList.toggle("is-active", match);
    });
    document.querySelectorAll("[data-slot-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.slotBtn === slotName);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    if (slotName !== "scan") stopQrCamera();
    if (slotName === "scan") {
      if (state.tableCode) showRedirectedMenu(state.tableCode);
      else showScannerView();
    }
    if (slotName === "track") renderTrackOrder();
    if (slotName === "support") renderSupportSlot();
    if (slotName === "profile") renderProfileSlot();
    updateFloatingCart();
  }

  document.querySelectorAll("[data-slot-btn], [data-go-slot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.slotBtn || btn.dataset.goSlot;
      if (target) goToSlot(target);
    });
  });

  // =====================================================
  // CART & ORDER PLACEMENT (Shared across Slot 1 & Slot 2)
  // =====================================================
  function addToCart(itemId, delta = 1) {
    const next = (state.cart[itemId] || 0) + delta;
    if (next <= 0) delete state.cart[itemId];
    else state.cart[itemId] = next;
    persist();
    renderBuilderList();
    renderBuilderTable();
    renderTableTicket();
    renderDigitalMenu();
    updateFloatingCart();
    if (delta > 0) {
      const item = getItemById(itemId);
      if (item) showToast(`Added ${item.name} to order`);
    }
  }

  function clearCart() {
    state.cart = {};
    persist();
    renderBuilderList();
    renderBuilderTable();
    renderTableTicket();
    renderDigitalMenu();
    updateFloatingCart();
  }

  function getCartStats() {
    let count = 0;
    let total = 0;
    const items = [];
    for (const [id, qty] of Object.entries(state.cart)) {
      const item = getItemById(id);
      if (item && qty > 0) {
        count += qty;
        total += item.price * qty;
        items.push({ id: item.id, name: item.name, price: item.price, qty });
      }
    }
    return { count, total, items };
  }

  function updateFloatingCart() {
    const { count, total } = getCartStats();
    document.getElementById("headerCartCount").textContent = count;
    const bar = document.getElementById("floatingCartBar");
    const tableLabel = state.tableCode ? `Table ${state.tableCode}` : "Table T05 (Auto-assigned)";
    document.getElementById("headerTableText").textContent = state.tableCode ? `TABLE ${state.tableCode}` : "SCAN TABLE QR";

    if (bar) {
      bar.hidden = !(count > 0 && state.activeSlot === "scan");
      document.getElementById("floatCartSummary").textContent = `${count} ${count === 1 ? "item" : "items"} · ${fmt(total)}`;
      document.getElementById("floatCartTable").textContent = tableLabel;
    }

    const activeCount = state.activeOrder && state.activeOrder.status !== "served" ? "1" : "";
    ["navTrackBadge", "dockTrackBadge"].forEach((id) => {
      const b = document.getElementById(id);
      if (b) {
        b.hidden = !activeCount;
        b.textContent = activeCount;
      }
    });
  }

  async function placeOrder() {
    const { count, total, items } = getCartStats();
    if (count === 0) {
      showToast("Add at least 1 dish before placing an order!");
      return;
    }
    const assignedTable = state.tableCode || "T05";
    state.tableCode = assignedTable;

    const order = {
      order_code: "TM-" + Math.floor(1000 + Math.random() * 9000),
      table_code: assignedTable,
      items,
      total_inr: total,
      payment_method: "Stripe",
      payment_status: "unpaid",
      status: "placed",
      created_at: new Date().toISOString()
    };

    state.activeOrder = order;
    state.orderHistory.unshift(order);
    state.cart = {};
    persist();

    await dbInsertOrder(order);
    renderBuilderList();
    renderBuilderTable();
    renderTableTicket();
    renderDigitalMenu();
    updateFloatingCart();
    showToast(`Order ${order.order_code} sent to TasteMe kitchen!`);
    goToSlot("track");
  }

  document.getElementById("headerCartBtn").addEventListener("click", () => {
    const { count } = getCartStats();
    if (count > 0) goToSlot("scan");
    else goToSlot("scan");
  });
  document.getElementById("floatPlaceOrderBtn").addEventListener("click", placeOrder);

  // =====================================================
  // SLOT 1: TASTEME HOME + SIGNATURE EFFECTS
  // =====================================================
  function initSlot1Home() {
    // Ticker
    const html = DATA.brand.tickerItems.map((t) => `<span class="ticker-item">${t}<span class="ticker-star">✦</span></span>`).join("");
    document.querySelectorAll(".ticker-track").forEach((el) => (el.innerHTML = html + html + html));

    // Stats, Pillars, Journey
    document.getElementById("tmStatsGrid").innerHTML = DATA.stats
      .map((s) => `<div class="tm-stat-card"><strong>${s.num}</strong><span>${s.label}</span></div>`)
      .join("");
    document.getElementById("tmJourneyRow").innerHTML = DATA.journey
      .map((j) => `<div class="journey-chip ${j.active ? "is-active" : ""}"><strong>${j.year}</strong><small>${j.text}</small></div>`)
      .join("");
    document.getElementById("tmPillarsGrid").innerHTML = DATA.pillars
      .map((p) => `<div class="tm-pillar-card"><div class="pillar-icon">${p.icon}</div><h4>${p.title}</h4><p>${p.desc}</p></div>`)
      .join("");

    initHeroRotatingTable();
    initDiningStrips();
    initTableBuilder();
    initCocktailReel();
    initOffers();
    initMenuBook();
    initFireSteamWipe();
    initReviewsSection();
    initLocationsSection();
  }

  // 1I. What Our Customers Say (Reviews + Stagger Reveal + 3D Glare Tilt + Counter)
  function initReviewsSection() {
    const section = document.getElementById("reviewsSection");
    const filtersBox = document.getElementById("reviewsFilters");
    const gridBox = document.getElementById("reviewsGrid");
    if (!section || !filtersBox || !gridBox) return;

    let activeTag = "All";
    let sectionVisible = false;
    let counted = false;

    function animateReviewStats() {
      if (counted) return;
      counted = true;
      const scoreEl = section.querySelector(".reviews-score");
      const countEl = section.querySelector(".reviews-summary-pill strong");
      const start = performance.now();
      const dur = 900;
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const ease = 1 - Math.pow(1 - t, 3);
        if (scoreEl) scoreEl.textContent = `${(4.9 * ease).toFixed(1)} ★`;
        if (countEl) countEl.textContent = `${Math.round(1240 * ease).toLocaleString("en-IN")}+ Verified Guests`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function renderFilters() {
      filtersBox.innerHTML = DATA.reviewFilters
        .map((t) => `<button type="button" class="tab-pill ${t === activeTag ? "is-active" : ""}" data-rev-tag="${t}">${t}</button>`)
        .join("");
      filtersBox.querySelectorAll("[data-rev-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTag = btn.dataset.revTag;
          renderFilters();
          renderCards();
        });
      });
    }

    function revealCardsStaggered() {
      const cards = Array.from(gridBox.querySelectorAll(".review-card"));
      cards.forEach((card, i) => {
        setTimeout(() => card.classList.add("is-revealed"), i * 75);
      });
    }

    function attachCardTilt(card) {
      card.addEventListener("mousemove", (e) => {
        if (window.innerWidth <= 780) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 10;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    }

    function renderCards() {
      const list = DATA.reviews.filter((r) => activeTag === "All" || r.tag === activeTag);
      gridBox.innerHTML = list
        .map((r) => {
          const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
          return `
            <article class="review-card">
              <div>
                <div class="review-top">
                  <span class="review-stars" aria-label="${r.rating} out of 5 stars">${stars}</span>
                  <span class="review-tag">${r.tag}</span>
                </div>
                <p class="review-quote" style="margin-top:12px">“${r.quote}”</p>
              </div>
              <div>
                <div class="review-dish" style="margin-bottom:12px">Ordered: ${r.dish}</div>
                <div class="review-author">
                  <div class="review-author-left">
                    <div class="review-avatar">${r.initials}</div>
                    <div>
                      <strong>${r.name}</strong>
                      <small>${r.location} · Verified</small>
                    </div>
                  </div>
                  <span class="review-date">${r.date}</span>
                </div>
              </div>
            </article>`;
        })
        .join("");

      gridBox.querySelectorAll(".review-card").forEach(attachCardTilt);
      if (sectionVisible) revealCardsStaggered();
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          sectionVisible = true;
          revealCardsStaggered();
          animateReviewStats();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(section);

    renderFilters();
    renderCards();
  }

  // 1J. Locations Across the GCC & Pune
  function initLocationsSection() {
    const filtersBox = document.getElementById("locationFilters");
    const gridBox = document.getElementById("locationsGrid");
    const legacyBox = document.getElementById("locationsLegacyWrap");
    if (!filtersBox || !gridBox || !legacyBox) return;

    let activeCountry = "All";

    function renderFilters() {
      filtersBox.innerHTML = DATA.locationFilters
        .map((c) => `<button type="button" class="loc-filter-btn ${c === activeCountry ? "is-active" : ""}" data-loc-country="${c}">${c}</button>`)
        .join("");
      filtersBox.querySelectorAll("[data-loc-country]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCountry = btn.dataset.locCountry;
          renderFilters();
          renderCards();
        });
      });
    }

    const pinSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`;

    function mapUrl(q) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
    }

    function renderCards() {
      const filtered = DATA.locations.filter((l) => activeCountry === "All" || l.country === activeCountry);
      const gccCards = filtered.filter((l) => l.status !== "legacy");
      const legacyCards = filtered.filter((l) => l.status === "legacy");

      gridBox.innerHTML = gccCards
        .map((l) => {
          const cls = l.status === "first" ? "is-first" : l.highlightBorder ? "is-highlight" : "";
          return `
            <article class="loc-card ${cls}">
              <div>
                <div class="loc-card-top">
                  <div class="loc-pin-box">${pinSvg}</div>
                  <span class="loc-badge ${l.status}">${l.label}</span>
                </div>
                <div style="margin-top:14px">
                  <h3 class="loc-city">${l.city}</h3>
                  <div class="loc-area">${l.area} · ${l.country}</div>
                  <p class="loc-desc">${l.desc}</p>
                </div>
              </div>
              <a class="loc-map-link" href="${mapUrl(l.mapQuery)}" target="_blank" rel="noopener noreferrer">View area on map →</a>
            </article>`;
        })
        .join("");

      legacyBox.innerHTML = legacyCards
        .map(
          (l) => `
          <div class="loc-legacy-bar">
            <div class="loc-legacy-left">
              <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
                <div class="loc-pin-box">${pinSvg}</div>
                <span class="loc-badge legacy">${l.label}</span>
              </div>
              <div class="loc-legacy-title">
                <h3>${l.city}</h3>
                <div class="loc-area">${l.area} · ${l.country}</div>
              </div>
              <p class="muted-copy" style="margin:0">${l.desc}</p>
            </div>
            <a class="loc-map-link" href="${mapUrl(l.mapQuery)}" target="_blank" rel="noopener noreferrer">View area on map →</a>
          </div>`
        )
        .join("");
    }

    renderFilters();
    renderCards();
  }

  // 1A. Hero Rotating Table
  let heroCurrent = 0;
  let heroWheelDeg = 0;

  function initHeroRotatingTable() {
    const wheel = document.getElementById("heroTableWheel");
    const ring = document.getElementById("heroDishesRing");
    const stage = document.getElementById("heroTableStage");
    const segs = document.getElementById("heroSegments");
    const dishes = DATA.signatureDishes;

    function render() {
      const radius = window.innerWidth <= 780 ? 142 : 355;
      ring.innerHTML = dishes
        .map((d, i) => {
          const rad = ((-135 + i * 45) * Math.PI) / 180;
          return `
            <div class="hero-plate-slot ${i === heroCurrent ? "is-active" : ""}" data-index="${i}"
                 style="transform:translate(${(Math.cos(rad) * radius).toFixed(1)}px, ${(Math.sin(rad) * radius).toFixed(1)}px)">
              <div class="hero-plate-inner" style="transform:rotate(${-heroWheelDeg}deg)">
                <img src="${d.image}" alt="${d.nameTop} ${d.nameBottom}" />
              </div>
            </div>`;
        })
        .join("");

      segs.innerHTML = dishes
        .map((d, i) => `<button type="button" class="hero-seg ${i === heroCurrent ? "is-active" : ""}" data-index="${i}" aria-label="${d.nameBottom}"></button>`)
        .join("");

      ring.querySelectorAll(".hero-plate-slot").forEach((slot) => {
        slot.addEventListener("click", () => {
          const idx = Number(slot.dataset.index);
          if (idx === heroCurrent) openDishSpotlight(dishes[idx]);
          else goTo(idx);
        });
      });
      segs.querySelectorAll(".hero-seg").forEach((s) => s.addEventListener("click", () => goTo(Number(s.dataset.index))));
      applyDeg(heroWheelDeg);
      updateCopy();
    }

    function applyDeg(deg) {
      wheel.style.transform = `rotate(${deg}deg)`;
      ring.querySelectorAll(".hero-plate-inner").forEach((el) => (el.style.transform = `rotate(${-deg}deg)`));
    }

    function updateCopy() {
      const d = dishes[heroCurrent];
      document.getElementById("heroIndex").textContent = `${d.index} / 08`;
      document.getElementById("heroCategory").textContent = d.category;
      document.getElementById("heroTitleTop").textContent = d.nameTop;
      document.getElementById("heroTitleBottom").textContent = d.nameBottom;
      document.getElementById("heroDesc").textContent = d.description;
      document.getElementById("heroPrice").textContent = fmt(d.price);
      ring.querySelectorAll(".hero-plate-slot").forEach((s, i) => s.classList.toggle("is-active", i === heroCurrent));
      segs.querySelectorAll(".hero-seg").forEach((s, i) => s.classList.toggle("is-active", i === heroCurrent));
    }

    function goTo(target) {
      const len = dishes.length;
      const wrapped = ((target % len) + len) % len;
      let diff = wrapped - heroCurrent;
      if (diff > len / 2) diff -= len;
      if (diff < -len / 2) diff += len;
      heroCurrent = wrapped;
      heroWheelDeg -= diff * 45;
      applyDeg(heroWheelDeg);
      updateCopy();
    }

    document.getElementById("heroPrevBtn").addEventListener("click", () => goTo(heroCurrent - 1));
    document.getElementById("heroNextBtn").addEventListener("click", () => goTo(heroCurrent + 1));

    let dragging = false, startAng = 0, startDeg = 0;
    const ptrAng = (e) => {
      const r = stage.getBoundingClientRect();
      return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    };
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".hero-plate-slot")) return;
      dragging = true;
      wheel.classList.add("is-dragging");
      startAng = ptrAng(e);
      startDeg = heroWheelDeg;
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      let delta = ptrAng(e) - startAng;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      heroWheelDeg = startDeg + delta;
      applyDeg(heroWheelDeg);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      wheel.classList.remove("is-dragging");
      const snapped = Math.round(heroWheelDeg / 45);
      heroWheelDeg = snapped * 45;
      heroCurrent = (((-snapped) % dishes.length) + dishes.length) % dishes.length;
      applyDeg(heroWheelDeg);
      updateCopy();
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    document.getElementById("heroViewDishBtn").addEventListener("click", () => openDishSpotlight(dishes[heroCurrent]));
    window.addEventListener("resize", render);
    render();
  }

  // Spotlight Modal
  let spotlightDish = null;
  function openDishSpotlight(dish) {
    spotlightDish = dish;
    document.getElementById("spotlightImg").src = dish.image;
    document.getElementById("spotlightCat").textContent = dish.category;
    document.getElementById("spotlightTitle").textContent = `${dish.nameTop} ${dish.nameBottom}`;
    document.getElementById("spotlightDesc").textContent = dish.description;
    document.getElementById("spotlightPrice").textContent = fmt(dish.price);
    const offsets = [
      { tx: "-120px", ty: "-90px", rot: "-20deg" },
      { tx: "120px", ty: "-85px", rot: "24deg" },
      { tx: "-125px", ty: "85px", rot: "-15deg" },
      { tx: "115px", ty: "90px", rot: "28deg" }
    ];
    document.getElementById("spotlightProps").innerHTML = (dish.props || ["🌿", "🌶️", "🧈", "✨"])
      .map((em, i) => `<span class="sp-prop" style="left:50%;top:50%;--tx:${offsets[i].tx};--ty:${offsets[i].ty};--rot:${offsets[i].rot}">${em}</span>`)
      .join("");
    document.getElementById("dishSpotlightModal").hidden = false;
  }
  document.getElementById("spotlightClose").addEventListener("click", () => (document.getElementById("dishSpotlightModal").hidden = true));
  document.getElementById("spotlightBackdrop").addEventListener("click", () => (document.getElementById("dishSpotlightModal").hidden = true));
  document.getElementById("spotlightAddBtn").addEventListener("click", () => {
    if (spotlightDish) {
      addToCart(spotlightDish.id, 1);
      document.getElementById("dishSpotlightModal").hidden = true;
    }
  });

  // 1C. Expanding Strips (1990s Pune Album)
  function initDiningStrips() {
    const box = document.getElementById("diningStrips");
    box.innerHTML = DATA.heritageStrips
      .map(
        (s, idx) => `
        <div class="dining-strip ${idx === 1 ? "is-open" : ""}" style="background:${s.tone}">
          <img class="strip-bg-img" src="${s.image}" alt="${s.title}" loading="lazy" />
          <div class="strip-scrim"></div>
          <span class="strip-vertical-label">${s.label}</span>
          <div class="strip-open-info"><span>${s.sub}</span><strong>${s.title}</strong></div>
        </div>`
      )
      .join("");
    const strips = Array.from(box.querySelectorAll(".dining-strip"));
    let tapLockY = null;
    const open = (t) => strips.forEach((s) => s.classList.toggle("is-open", s === t));
    strips.forEach((s) => {
      s.addEventListener("mouseenter", () => { if (window.innerWidth > 780) open(s); });
      s.addEventListener("click", () => { open(s); tapLockY = window.scrollY; });
    });
    window.addEventListener("scroll", () => {
      if (window.innerWidth > 780 || state.activeSlot !== "home") return;
      if (tapLockY !== null) {
        if (Math.abs(window.scrollY - tapLockY) < window.innerHeight * 0.33) return;
        tapLockY = null;
      }
      const targetY = window.innerHeight * 0.55;
      let best = null, bestD = Infinity;
      strips.forEach((s) => {
        const r = s.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - targetY);
        if (d < bestD) { bestD = d; best = s; }
      });
      if (best && bestD < 150) open(best);
    }, { passive: true });
  }

  // 1D. Set Your Own Table
  let activeBuilderTab = "pavbhaji";
  const slotCoords = [
    { x: 50, y: 24 }, { x: 76, y: 42 }, { x: 67, y: 73 }, { x: 33, y: 73 },
    { x: 24, y: 42 }, { x: 50, y: 50 }, { x: 50, y: 80 }, { x: 76, y: 64 }
  ];

  function initTableBuilder() {
    document.querySelectorAll("#builderTabs .tab-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBuilderTab = btn.dataset.tab;
        document.querySelectorAll("#builderTabs .tab-pill").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderBuilderList();
      });
    });
    document.getElementById("clearTableBtn").addEventListener("click", clearCart);
    document.getElementById("placeHomeOrderBtn").addEventListener("click", placeOrder);
    renderBuilderList();
    renderBuilderTable();
    renderTableTicket();
  }

  function renderBuilderList() {
    const list = document.getElementById("builderDishList");
    if (!list) return;
    const items = DATA.menuItems.filter((m) => m.cat === activeBuilderTab).slice(0, 6);
    list.innerHTML = items
      .map((d) => {
        const qty = state.cart[d.id] || 0;
        return `
          <div class="builder-dish-row">
            <div class="dish-thumb-wrap">
              <img src="${d.img}" alt="${d.name}" loading="lazy" />
              ${qty > 0 ? `<span class="thumb-count">${qty}</span>` : ""}
            </div>
            <div>
              <h3 class="dish-row-title"><span>${d.name.toUpperCase()}</span><span class="veg-dot"></span></h3>
              <p class="dish-row-desc">${d.desc}</p>
            </div>
            <div class="dish-row-actions">
              <span class="dish-row-price">${fmt(d.price)}</span>
              <button type="button" class="plus-circle-btn" data-badd="${d.id}">+</button>
            </div>
          </div>`;
      })
      .join("");
    list.querySelectorAll("[data-badd]").forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.badd, 1)));
  }

  function renderBuilderTable() {
    const slots = document.getElementById("builderTableSlots");
    const hint = document.getElementById("tableEmptyHint");
    if (!slots || !hint) return;
    const entries = Object.entries(state.cart);
    hint.classList.toggle("is-hidden", entries.length > 0);
    slots.innerHTML = entries.slice(0, slotCoords.length).map(([id, qty], idx) => {
      const item = getItemById(id);
      if (!item) return "";
      const pos = slotCoords[idx];
      return `<div class="placed-dish" style="left:${pos.x}%;top:${pos.y}%"><img src="${item.img || item.image}" alt="${item.name}"/>${qty > 1 ? `<span class="placed-qty-badge">× ${qty}</span>` : ""}</div>`;
    }).join("");
  }

  function renderTableTicket() {
    const body = document.getElementById("ticketBody");
    const countEl = document.getElementById("ticketItemCount");
    const totalEl = document.getElementById("ticketTotal");
    if (!body) return;
    const { count, total, items } = getCartStats();
    countEl.textContent = `— ${count} ${count === 1 ? "ITEM" : "ITEMS"}`;
    totalEl.textContent = fmt(total);
    if (items.length === 0) {
      body.innerHTML = `<p class="ticket-empty">No dishes placed yet. Tap + to add plates to your table.</p>`;
      return;
    }
    body.innerHTML = items.map((it) => `
      <div class="ticket-line">
        <span>${it.qty > 1 ? `${it.qty}× ` : ""}${it.name}</span>
        <div class="ticket-line-right">
          <span>${fmt(it.price * it.qty)}</span>
          <button type="button" class="minus-circle-btn" data-brem="${it.id}">−</button>
        </div>
      </div>`).join("");
    body.querySelectorAll("[data-brem]").forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.brem, -1)));
  }

  // 1E. Cream Bowl & Shakes Reel + Jelly Ribbon
  function initCocktailReel() {
    const track = document.getElementById("cocktailTrack");
    track.innerHTML = DATA.reelCards.map((c) => `
      <article class="cocktail-card" style="background:linear-gradient(160deg,${c.color},#0f2205)">
        <span class="cocktail-card-num">${c.num}</span>
        <img class="cocktail-card-img" src="${c.image}" alt="${c.name}" loading="lazy" />
        <div class="cocktail-card-scrim"></div>
        <div class="cocktail-card-info"><h3>${c.name}</h3><p>${c.notes}</p></div>
      </article>`).join("");

    const words = ["PURELY", "FRESHLY", "SERIOUSLY"];
    const typingEl = document.getElementById("cocktailTypingWord");
    let w = 0, ch = words[0].length, del = true;
    setInterval(() => {
      if (del) { ch--; typingEl.textContent = words[w].slice(0, Math.max(0, ch)); if (ch <= 0) { del = false; w = (w + 1) % words.length; } }
      else { ch++; typingEl.textContent = words[w].slice(0, ch); if (ch >= words[w].length + 6) { del = true; ch = words[w].length; } }
    }, 115);

    const wrap = document.getElementById("jellyRibbonWrap");
    const path = document.getElementById("jellyRibbonPath");
    const tpath = document.getElementById("jellyTextPath");
    const sec = document.getElementById("homeReelSection");
    const fill = document.getElementById("cocktailProgressFill");
    const counter = document.getElementById("cocktailCounter");
    const cards = Array.from(track.querySelectorAll(".cocktail-card"));
    let vis = false, pull = 0, targetPull = 0, phase = 0, toff = 0, curX = 0;

    new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(wrap);
    wrap.addEventListener("mousemove", (e) => {
      const r = wrap.getBoundingClientRect();
      targetPull = ((e.clientY - r.top) / r.height - 0.5) * 44;
    });
    wrap.addEventListener("mouseleave", () => (targetPull = 0));

    function anim() {
      if (state.activeSlot === "home") {
        if (vis) {
          phase += 0.04;
          pull += (targetPull - pull) * 0.1;
          path.setAttribute("d", `M -100,60 Q 360,${(60 + Math.sin(phase) * 18 + pull).toFixed(1)} 720,60 T 1540,${(60 - Math.sin(phase) * 18 - pull * 0.6).toFixed(1)}`);
          toff = (toff - 0.08) % 50;
          tpath.setAttribute("startOffset", `${toff.toFixed(2)}%`);
        }
        const span = Math.max(1, sec.offsetHeight - window.innerHeight);
        const maxX = Math.max(0, track.scrollWidth - window.innerWidth + 96);
        const p = Math.max(0, Math.min(1, (window.scrollY - sec.offsetTop) / span));
        const targetX = -p * maxX;
        const diff = targetX - curX;
        if (Math.abs(diff) > 0.25) {
          curX += diff * 0.1;
          track.style.transform = `translate3d(${curX.toFixed(1)}px,0,0)`;
          const tilt = Math.max(-5, Math.min(5, diff * 0.03));
          cards.forEach((c) => (c.style.transform = `rotate(${tilt.toFixed(2)}deg)`));
          fill.style.width = `${(12.5 + p * 87.5).toFixed(1)}%`;
          counter.textContent = `0${Math.min(8, Math.max(1, Math.round(p * 7) + 1))} / 08`;
        }
      }
      requestAnimationFrame(anim);
    }
    requestAnimationFrame(anim);
  }

  // 1F. Offers Slider
  function initOffers() {
    const track = document.getElementById("offersTrack");
    const dots = document.getElementById("offersDots");
    let cur = 0;
    track.innerHTML = DATA.offers.map((o) => `
      <div class="offer-slide" style="background:${o.bg}">
        <div>
          <span class="offer-kicker">${o.kicker}</span>
          <h3>${o.title}</h3>
          <div class="offer-sub">${o.subtitle}</div>
          <div class="offer-when">${o.when}</div>
          <div class="offer-actions">
            <button type="button" class="btn-yellow-pill" data-go-slot="scan"><span>${o.cta}</span><span class="btn-circle-arrow">→</span></button>
            <span class="offer-note">${o.note}</span>
          </div>
        </div>
        <div class="offer-visual"><img src="${o.image}" alt="${o.title}"/><div class="offer-save-badge">${o.saveBadge}</div></div>
      </div>`).join("");
    dots.innerHTML = DATA.offers.map((_, i) => `<button type="button" class="offer-dot ${i === 0 ? "is-active" : ""}" data-od="${i}"></button>`).join("");
    const go = (i) => {
      cur = ((i % DATA.offers.length) + DATA.offers.length) % DATA.offers.length;
      track.style.transform = `translateX(-${cur * 100}%)`;
      dots.querySelectorAll(".offer-dot").forEach((d, idx) => d.classList.toggle("is-active", idx === cur));
    };
    document.getElementById("offerPrevBtn").addEventListener("click", () => go(cur - 1));
    document.getElementById("offerNextBtn").addEventListener("click", () => go(cur + 1));
    dots.querySelectorAll(".offer-dot").forEach((d) => d.addEventListener("click", () => go(Number(d.dataset.od))));
    track.querySelectorAll("[data-go-slot]").forEach((b) => b.addEventListener("click", () => goToSlot(b.dataset.goSlot)));
  }

  // 1G. 3D Menu Book
  function initMenuBook() {
    const leavesBox = document.getElementById("bookLeaves");
    const chipsBox = document.getElementById("bookChips");
    const sec = document.getElementById("menuBookSection");
    const spreads = DATA.menuBook;
    const leafCount = spreads.length - 1;

    leavesBox.innerHTML = Array.from({ length: leafCount }, (_, i) => {
      const f = spreads[i], b = spreads[i + 1];
      const fHtml = f.isCover
        ? `<div class="leaf-face leaf-front book-cover-face"><div class="cover-ornament"><span>SINCE 1992 · PURE VEG</span><h3>TASTEME</h3><span>BOMBAY PUNE CHOWPATTY</span></div></div>`
        : `<div class="leaf-face leaf-front">${renderBookRight(f.right)}</div>`;
      return `<div class="book-leaf">${fHtml}<div class="leaf-face leaf-back">${renderBookLeft(b.left)}</div></div>`;
    }).join("");
    document.getElementById("bookRightBase").innerHTML = `<div class="leaf-face leaf-front" style="border-radius:0 10px 10px 0">${renderBookRight(spreads[spreads.length - 1].right)}</div>`;
    chipsBox.innerHTML = spreads.map((s, i) => `<button type="button" class="book-chip ${i === 0 ? "is-active" : ""}" data-sp="${i}">${s.chip}</button>`).join("");

    const leaves = Array.from(leavesBox.querySelectorAll(".book-leaf"));
    const chips = Array.from(chipsBox.querySelectorAll(".book-chip"));
    let p = 0, lastP = -1;

    const scrollToSpread = (idx) => {
      const span = Math.max(1, sec.offsetHeight - window.innerHeight);
      window.scrollTo({ top: sec.offsetTop + (idx / leafCount) * span, behavior: "smooth" });
    };
    chips.forEach((c) => c.addEventListener("click", () => scrollToSpread(Number(c.dataset.sp))));
    document.getElementById("bookPrevBtn").addEventListener("click", () => scrollToSpread(Math.max(0, Math.round(p) - 1)));
    document.getElementById("bookNextBtn").addEventListener("click", () => scrollToSpread(Math.min(leafCount, Math.round(p) + 1)));

    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    function anim() {
      if (state.activeSlot === "home") {
        const span = Math.max(1, sec.offsetHeight - window.innerHeight);
        const target = Math.max(0, Math.min(1, (window.scrollY - sec.offsetTop) / span)) * leafCount;
        p += (target - p) * 0.1;
        if (Math.abs(p - lastP) > 0.001) {
          lastP = p;
          const active = Math.min(leafCount, Math.max(0, Math.round(p)));
          chips.forEach((c, idx) => c.classList.toggle("is-active", idx === active));
          leaves.forEach((leaf, i) => {
            const rawT = Math.max(0, Math.min(1, (p - i - 0.08) / 0.84));
            const t = rawT <= 0.001 ? 0 : rawT >= 0.999 ? 1 : ease(rawT);
            leaf.style.transform = t === 0 || t === 1 ? `rotateY(${-180 * t}deg)` : `translateZ(${(Math.sin(Math.PI * t) * 18).toFixed(1)}px) rotateY(${(-180 * t).toFixed(2)}deg)`;
            leaf.style.zIndex = t === 0 ? leafCount - i : t === 1 ? i + 1 : leafCount + 10;
          });
        }
      }
      requestAnimationFrame(anim);
    }
    requestAnimationFrame(anim);
  }

  function renderBookLeft(left) {
    if (!left) return "";
    if (left.type === "intro") {
      return `
        <img class="page-intro-img" src="${left.image}" alt="${left.heading}"/>
        <h4 class="page-heading">${left.heading}</h4>
        <p class="page-body">${left.body}</p>
        ${left.toc.map((r) => `<div class="toc-row"><span class="toc-ch">${r.ch}</span><strong>${r.name}</strong><span class="toc-dots"></span><span>${r.page}</span></div>`).join("")}
        <span class="page-num">${left.pageNum}</span>`;
    }
    return `<img class="page-photo-full" src="${left.image}" alt="${left.caption}"/><h4 class="page-heading">${left.caption}</h4><span class="page-num">${left.pageNum}</span>`;
  }

  function renderBookRight(r) {
    if (!r) return "";
    return `
      <div class="chapter-head"><div><small>${r.chapter}</small><h4>${r.title}</h4></div><div class="chapter-stamp">${r.stamp}</div></div>
      <p class="chapter-sub">${r.subtitle}</p>
      ${r.items.map((it) => `
        <div class="menu-item-row">
          <div class="menu-item-top"><span class="veg-dot"></span><span class="menu-item-name">${it.name}</span><span class="menu-item-dots"></span><span class="menu-item-price">${it.price}</span></div>
          <div class="menu-item-desc">${it.desc}</div>
        </div>`).join("")}
      <span class="page-num">${r.pageNum}</span>`;
  }

  // 1H. Tawa & Cream Split Wipe
  function initFireSteamWipe() {
    const fireCanvas = document.getElementById("fsFireCanvas");
    const creamCanvas = document.getElementById("fsSteamCanvas");
    function drawLoop(canvas, bg1, bg2, pColor) {
      const ctx = canvas.getContext("2d");
      const pts = Array.from({ length: 30 }, () => ({ x: Math.random(), y: Math.random(), vy: 0.002 + Math.random() * 0.003, r: 18 + Math.random() * 48 }));
      const resize = () => { canvas.width = canvas.clientWidth || 700; canvas.height = canvas.clientHeight || 400; };
      resize();
      window.addEventListener("resize", resize);
      function tick() {
        if (state.activeSlot === "home") {
          const w = canvas.width, h = canvas.height;
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, bg1); g.addColorStop(1, bg2);
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
          for (const p of pts) {
            p.y -= p.vy;
            if (p.y < -0.15) { p.y = 1.15; p.x = Math.random(); }
            ctx.fillStyle = pColor;
            ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.fill();
          }
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    drawLoop(fireCanvas, "#182b08", "#752c07", "rgba(255, 165, 30, 0.16)");
    drawLoop(creamCanvas, "#1c4a0d", "#51a829", "rgba(255, 255, 255, 0.12)");

    const frame = document.getElementById("fireSteamFrame");
    const layer = document.getElementById("fsFireLayer");
    const div = document.getElementById("fsDivider");
    let touched = false, dragging = false, t = 0;
    const setPct = (v) => {
      const pct = Math.max(8, Math.min(92, v));
      layer.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
      div.style.left = `${pct.toFixed(2)}%`;
    };
    div.addEventListener("pointerdown", (e) => { touched = true; dragging = true; div.setPointerCapture(e.pointerId); });
    frame.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const r = frame.getBoundingClientRect();
      setPct(((e.clientX - r.left) / r.width) * 100);
    });
    window.addEventListener("pointerup", () => (dragging = false));
    (function sweep() { if (!touched && state.activeSlot === "home") { t += 0.016; setPct(50 + Math.sin(t) * 24); } requestAnimationFrame(sweep); })();
  }

  // =====================================================
  // SLOT 2: QR TABLE SCANNER -> REDIRECT TO MENU
  // =====================================================
  let qrStream = null;
  let qrRaf = null;
  let menuCatFilter = "all";

  function initSlot2ScannerAndMenu() {
    // Quick Table QR grid
    const qrGrid = document.getElementById("tableQrGrid");
    qrGrid.innerHTML = DATA.tables.map((code) => `
      <button type="button" class="table-qr-card" data-qr-table="${code}">
        <strong>${code}</strong>
        <small>Tap to scan</small>
      </button>`).join("");

    qrGrid.querySelectorAll("[data-qr-table]").forEach((btn) => {
      btn.addEventListener("click", () => onTableScanned(btn.dataset.qrTable));
    });

    document.getElementById("manualTableBtn").addEventListener("click", () => {
      const val = document.getElementById("manualTableInput").value.trim().toUpperCase();
      if (!val) { showToast("Enter a table code like T05"); return; }
      onTableScanned(val);
    });

    document.getElementById("startCameraBtn").addEventListener("click", startQrCamera);
    document.getElementById("stopCameraBtn").addEventListener("click", stopQrCamera);
    document.getElementById("rescanTableBtn").addEventListener("click", () => {
      state.tableCode = null;
      persist();
      updateFloatingCart();
      showScannerView();
    });

    // Menu category pills
    const catBox = document.getElementById("menuCatPills");
    catBox.innerHTML = DATA.categories.map((c) => `
      <button type="button" class="tab-pill ${c.id === "all" ? "is-active" : ""}" data-mcat="${c.id}">${c.label}</button>`).join("");
    catBox.querySelectorAll("[data-mcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        menuCatFilter = btn.dataset.mcat;
        catBox.querySelectorAll(".tab-pill").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderDigitalMenu();
      });
    });

    document.getElementById("menuSearchInput").addEventListener("input", renderDigitalMenu);

    // URL deep link check: e.g. ?table=T05 or #table=T05
    const params = new URLSearchParams(window.location.search);
    const urlTable = params.get("table");
    if (urlTable) {
      state.tableCode = urlTable.toUpperCase();
      persist();
      goToSlot("scan");
      showRedirectedMenu(state.tableCode);
    }
  }

  function showScannerView() {
    document.getElementById("scannerView").hidden = false;
    document.getElementById("digitalMenuView").hidden = true;
    document.getElementById("scannerActiveBadge").textContent = state.tableCode ? `TABLE ${state.tableCode}` : "NO TABLE SELECTED";
    updateFloatingCart();
  }

  function onTableScanned(rawText) {
    // Extract table code from URL like https://tasteme.in/?table=T05 or /r/tasteme/t05 or plain "T05"
    let code = String(rawText).trim();
    const match = code.match(/(?:table=|\/t)(\w+)/i);
    if (match) code = match[1];
    code = code.toUpperCase().slice(0, 8) || "T05";
    state.tableCode = code;
    persist();
    stopQrCamera();
    showToast(`QR Scanned! Redirecting to Menu for Table ${code}...`);
    showRedirectedMenu(code);
  }

  function showRedirectedMenu(code) {
    document.getElementById("scannerView").hidden = true;
    document.getElementById("digitalMenuView").hidden = false;
    document.getElementById("menuTablePill").textContent = `✓ TABLE ${code} LINKED · REDIRECTED TO MENU`;
    renderDigitalMenu();
    updateFloatingCart();
  }

  async function startQrCamera() {
    const video = document.getElementById("qrVideo");
    const msg = document.getElementById("cameraStatusMsg");
    const startBtn = document.getElementById("startCameraBtn");
    const stopBtn = document.getElementById("stopCameraBtn");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      msg.textContent = "Camera API unavailable here — tap any Table QR sticker on the right!";
      return;
    }
    try {
      qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      video.srcObject = qrStream;
      await video.play();
      startBtn.hidden = true;
      stopBtn.hidden = false;
      msg.textContent = "Scanning for TasteMe Table QR Code...";

      const canvas = document.getElementById("qrCanvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const detector = "BarcodeDetector" in window ? new window.BarcodeDetector({ formats: ["qr_code"] }) : null;

      async function scanFrame() {
        if (!qrStream) return;
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          if (detector) {
            try {
              const codes = await detector.detect(video);
              if (codes.length > 0 && codes[0].rawValue) { onTableScanned(codes[0].rawValue); return; }
            } catch {}
          } else if (window.jsQR) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = window.jsQR(imgData.data, imgData.width, imgData.height);
            if (code && code.data) { onTableScanned(code.data); return; }
          }
        }
        qrRaf = requestAnimationFrame(scanFrame);
      }
      qrRaf = requestAnimationFrame(scanFrame);
    } catch (err) {
      msg.textContent = "Camera permission declined — tap any Table QR sticker on the right to proceed.";
    }
  }

  function stopQrCamera() {
    if (qrRaf) cancelAnimationFrame(qrRaf);
    qrRaf = null;
    if (qrStream) {
      qrStream.getTracks().forEach((t) => t.stop());
      qrStream = null;
    }
    const startBtn = document.getElementById("startCameraBtn");
    const stopBtn = document.getElementById("stopCameraBtn");
    if (startBtn) startBtn.hidden = false;
    if (stopBtn) stopBtn.hidden = true;
  }

  function renderDigitalMenu() {
    const grid = document.getElementById("digitalMenuGrid");
    if (!grid) return;
    const q = (document.getElementById("menuSearchInput").value || "").trim().toLowerCase();

    const list = DATA.menuItems.filter((it) => {
      if (menuCatFilter !== "all" && it.cat !== menuCatFilter) return false;
      if (q && !`${it.name} ${it.desc} ${it.cat}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-card" style="grid-column:1/-1"><h3>No matching dishes</h3><p>Try clearing the search filter.</p></div>`;
      return;
    }

    grid.innerHTML = list.map((it) => {
      const qty = state.cart[it.id] || 0;
      return `
        <article class="menu-item-card">
          <div>
            <div class="menu-card-top">
              <img src="${it.img}" alt="${it.name}" loading="lazy"/>
              <div>
                <div class="menu-card-badges">
                  <span class="mini-badge">Pure Veg</span>
                  ${it.badge ? `<span class="mini-badge">${it.badge}</span>` : ""}
                </div>
                <h4>${it.name}</h4>
              </div>
            </div>
            <p class="menu-card-desc">${it.desc}</p>
          </div>
          <div class="menu-card-foot">
            <span class="menu-card-price">${fmt(it.price)}</span>
            ${
              qty > 0
                ? `<div class="qty-stepper"><button type="button" data-dm-sub="${it.id}">−</button><span>${qty}</span><button type="button" data-dm-add="${it.id}">+</button></div>`
                : `<button type="button" class="btn-forest-pill small" data-dm-add="${it.id}">+ ADD</button>`
            }
          </div>
        </article>`;
    }).join("");

    grid.querySelectorAll("[data-dm-add]").forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.dmAdd, 1)));
    grid.querySelectorAll("[data-dm-sub]").forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.dmSub, -1)));
  }

  // =====================================================
  // SLOT 3: TRACK ORDER (KDS LIVE STATUS + BILL)
  // =====================================================
  const ORDER_STAGES = [
    { key: "placed", title: "Order Placed", desc: "Received from your table QR session", eta: "14 mins" },
    { key: "kds", title: "Sent to Kitchen (KDS)", desc: "Queued on the TasteMe Chowpatty & Cream stations", eta: "11 mins" },
    { key: "cooking", title: "Cooking on Tawa / Blending", desc: "Chef is preparing your fresh pure-veg order", eta: "6 mins" },
    { key: "ready", title: "Ready to Serve", desc: "Plated hot — waiter is picking it up now", eta: "1 min" },
    { key: "served", title: "Served at Table", desc: "Enjoy your meal! Call waiter anytime in Support", eta: "Served ✓" }
  ];

  function initSlot3Track() {
    // Handle Stripe redirect return (?payment=success&order=TM-1234&session_id=...)
    const params = new URLSearchParams(window.location.search);
    const payStatus = params.get("payment");
    const retOrder = params.get("order");
    if (payStatus === "success" && state.activeOrder && (!retOrder || retOrder === state.activeOrder.order_code)) {
      markOrderPaid("Stripe", params.get("session_id") || "cs_live_redirect");
      goToSlot("track");
      showToast(`Stripe payment confirmed for ${state.activeOrder.order_code}!`);
      window.history.replaceState({}, "", window.location.pathname);
    } else if (payStatus === "cancelled") {
      goToSlot("track");
      showToast("Stripe payment cancelled — you can retry anytime.");
      window.history.replaceState({}, "", window.location.pathname);
    }

    document.getElementById("advanceOrderStatusBtn").addEventListener("click", async () => {
      if (!state.activeOrder) return;
      const idx = ORDER_STAGES.findIndex((s) => s.key === state.activeOrder.status);
      const nextIdx = Math.min(ORDER_STAGES.length - 1, idx + 1);
      state.activeOrder.status = ORDER_STAGES[nextIdx].key;
      const h = state.orderHistory.find((o) => o.order_code === state.activeOrder.order_code);
      if (h) h.status = state.activeOrder.status;
      persist();
      await dbUpdateOrderStatus(state.activeOrder.order_code, state.activeOrder.status);
      renderTrackOrder();
      updateFloatingCart();
      showToast(`Order status: ${ORDER_STAGES[nextIdx].title}`);
    });

    document.querySelectorAll("#paymentMethodChips .choice-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#paymentMethodChips .choice-chip").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        if (state.activeOrder) {
          state.activeOrder.payment_method = chip.dataset.pay;
          persist();
          document.getElementById("trackPaymentLabel").textContent = chip.dataset.pay;
          updatePayButtonLabel();
        }
      });
    });

    document.getElementById("confirmPayBtn").addEventListener("click", handleOrderPayment);

    // Stripe Test Modal controls
    const sModal = document.getElementById("stripeModal");
    document.getElementById("stripeModalClose").addEventListener("click", () => (sModal.hidden = true));
    document.getElementById("stripeModalBackdrop").addEventListener("click", () => (sModal.hidden = true));
    document.getElementById("stripeDemoForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = document.getElementById("stripeDemoPaySubmit");
      btn.disabled = true;
      btn.querySelector("span").textContent = "PROCESSING WITH STRIPE...";
      setTimeout(async () => {
        await markOrderPaid("Stripe", "cs_test_" + Math.random().toString(36).slice(2, 12));
        btn.disabled = false;
        btn.querySelector("span").textContent = "AUTHORIZE & PAY NOW";
        sModal.hidden = true;
        showToast("Stripe payment succeeded ✓");
      }, 650);
    });
  }

  function updatePayButtonLabel() {
    const lbl = document.getElementById("confirmPayBtnLabel");
    if (!lbl || !state.activeOrder) return;
    if (state.activeOrder.payment_status === "paid") {
      lbl.textContent = "PAID VIA STRIPE ✓";
      return;
    }
    lbl.textContent = state.activeOrder.payment_method === "Stripe" ? "PAY WITH STRIPE" : `CONFIRM ${state.activeOrder.payment_method.toUpperCase()}`;
  }

  async function markOrderPaid(method, sessionId = null) {
    if (!state.activeOrder) return;
    state.activeOrder.payment_status = "paid";
    state.activeOrder.payment_method = method;
    state.activeOrder.stripe_session_id = sessionId;
    const h = state.orderHistory.find((o) => o.order_code === state.activeOrder.order_code);
    if (h) {
      h.payment_status = "paid";
      h.payment_method = method;
    }
    persist();
    await dbUpdateOrderPayment(state.activeOrder.order_code, "paid", method, sessionId);
    renderTrackOrder();
    document.getElementById("paymentFeedback").textContent = `✓ Payment confirmed via ${method} for ${state.activeOrder.order_code}.`;
  }

  async function handleOrderPayment() {
    if (!state.activeOrder) return;
    const o = state.activeOrder;
    if (o.payment_status === "paid") {
      showToast("This order is already paid ✓");
      return;
    }
    const tax = Math.round(o.total_inr * 0.05);
    const grandTotal = o.total_inr + tax;

    if (o.payment_method !== "Stripe") {
      document.getElementById("paymentFeedback").textContent = `✓ ${o.payment_method} selected for ${o.order_code} (${fmt(grandTotal)}). Our team will assist at Table ${o.table_code}.`;
      showToast(`Confirmed: ${o.payment_method}`);
      return;
    }

    const endpoint = (state.config.stripeCheckoutEndpoint || "").trim();
    const stripePk = (state.config.stripePublishableKey || "").trim();

    // 1. Direct Stripe Payment Link support (e.g. https://buy.stripe.com/...)
    if (endpoint.includes("buy.stripe.com")) {
      const sep = endpoint.includes("?") ? "&" : "?";
      window.location.href = `${endpoint}${sep}client_reference_id=${encodeURIComponent(o.order_code)}`;
      return;
    }

    // 2. Live Stripe Checkout via Supabase Edge Function
    if (endpoint && stripePk && window.Stripe) {
      try {
        showToast("Connecting to Stripe Checkout...");
        const headers = { "Content-Type": "application/json" };
        if (state.config.supabaseAnonKey) {
          headers["Authorization"] = `Bearer ${state.config.supabaseAnonKey}`;
          headers["apikey"] = state.config.supabaseAnonKey;
        }
        const baseUrl = window.location.origin + window.location.pathname;
        const res = await fetch(endpoint, {
          method: "POST",
          headers,
          body: JSON.stringify({
            order_code: o.order_code,
            table_code: o.table_code,
            items: o.items,
            tax_inr: tax,
            success_url: baseUrl,
            cancel_url: baseUrl
          })
        });
        const data = await res.json();
        if (data.url) {
          window.location.href = data.url;
          return;
        }
        if (data.sessionId) {
          const stripe = window.Stripe(stripePk);
          await stripe.redirectToCheckout({ sessionId: data.sessionId });
          return;
        }
        throw new Error(data.error || "Unable to create Stripe session");
      } catch (err) {
        document.getElementById("paymentFeedback").textContent = `Stripe error: ${err.message}. Falling back to Stripe Test Modal.`;
      }
    }

    // 3. Built-in Stripe Test Mode Modal when live keys aren't set yet
    document.getElementById("stripeModalAmount").textContent = fmt(grandTotal);
    document.getElementById("stripeModalMeta").textContent = `Order ${o.order_code} · Table ${o.table_code}`;
    document.getElementById("stripeModal").hidden = false;
  }

  function renderTrackOrder() {
    const empty = document.getElementById("trackEmptyState");
    const active = document.getElementById("trackActiveView");
    const chip = document.getElementById("trackOrderCodeChip");

    if (!state.activeOrder) {
      empty.hidden = false;
      active.hidden = true;
      chip.textContent = "NO ACTIVE ORDER";
      return;
    }

    empty.hidden = true;
    active.hidden = false;
    const o = state.activeOrder;
    const stageIdx = Math.max(0, ORDER_STAGES.findIndex((s) => s.key === o.status));

    chip.textContent = `${o.order_code} · ${ORDER_STAGES[stageIdx].title.toUpperCase()}`;
    document.getElementById("trackTableLabel").textContent = o.table_code;
    document.getElementById("trackEtaLabel").textContent = ORDER_STAGES[stageIdx].eta;
    document.getElementById("trackPaymentLabel").textContent = o.payment_method;

    document.getElementById("orderStatusSteps").innerHTML = ORDER_STAGES.map((s, idx) => `
      <div class="status-step ${idx < stageIdx ? "is-done" : idx === stageIdx ? "is-current" : ""}">
        <div class="step-dot">${idx <= stageIdx ? "✓" : idx + 1}</div>
        <div><strong>${s.title}</strong><small>${s.desc}</small></div>
      </div>`).join("");

    document.getElementById("trackItemsList").innerHTML = o.items.map((it) => `
      <div class="track-item-line"><span>${it.qty}× ${it.name}</span><strong>${fmt(it.price * it.qty)}</strong></div>`).join("");
    const tax = Math.round(o.total_inr * 0.05);
    document.getElementById("trackSubtotal").textContent = fmt(o.total_inr);
    document.getElementById("trackTax").textContent = fmt(tax);
    document.getElementById("trackGrandTotal").textContent = fmt(o.total_inr + tax);

    const payPill = document.getElementById("trackPayStatusPill");
    const isPaid = o.payment_status === "paid";
    if (payPill) {
      payPill.textContent = isPaid ? `PAID VIA ${o.payment_method.toUpperCase()} ✓` : "UNPAID";
      payPill.classList.toggle("is-paid", isPaid);
    }
    updatePayButtonLabel();
  }

  // =====================================================
  // SLOT 4: HELP & SUPPORT (CALL WAITER + FEEDBACK)
  // =====================================================
  let fbRating = 5;

  function initSlot4Support() {
    document.querySelectorAll("#waiterButtons .waiter-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const table = state.tableCode || "T05";
        const call = {
          table_code: table,
          reason: btn.dataset.reason,
          status: "Waiter Notified ✓",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        state.waiterCalls.unshift(call);
        persist();
        await dbInsertWaiterCall({ table_code: table, reason: call.reason, status: "pending" });
        renderSupportSlot();
        showToast(`Waiter pinged for Table ${table}: ${call.reason}`);
      });
    });

    document.querySelectorAll("#starRating button").forEach((btn) => {
      btn.addEventListener("click", () => {
        fbRating = Number(btn.dataset.star);
        document.querySelectorAll("#starRating button").forEach((b) => b.classList.toggle("is-on", Number(b.dataset.star) <= fbRating));
      });
    });

    document.getElementById("feedbackForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const cat = document.getElementById("fbCategory").value;
      const msg = document.getElementById("fbMessage").value.trim();
      if (!msg) return;
      const fb = {
        id: "FB-" + Math.floor(100 + Math.random() * 900),
        guest_name: state.user ? state.user.name : "Table Guest",
        table_code: state.tableCode || "Walk-in",
        rating: fbRating,
        category: cat,
        message: msg,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      state.feedbackList.unshift(fb);
      persist();
      await dbInsertFeedback(fb);
      document.getElementById("fbMessage").value = "";
      document.getElementById("feedbackStatus").textContent = `Thank you! Ticket ${fb.id} (${cat}) sent to TasteMe management.`;
      renderSupportSlot();
    });
  }

  function renderSupportSlot() {
    document.getElementById("supportTableChip").textContent = `TABLE: ${state.tableCode || "T05"}`;
    const log = document.getElementById("waiterCallLog");
    log.innerHTML = state.waiterCalls.length === 0
      ? `<span class="log-empty">No waiter pings sent yet during this visit.</span>`
      : state.waiterCalls.slice(0, 5).map((c) => `
          <div class="waiter-ping-item">
            <span><strong>${c.table_code}</strong> · ${c.reason} (${c.time})</span>
            <span class="ping-status">${c.status}</span>
          </div>`).join("");

    const fbBox = document.getElementById("feedbackHistory");
    fbBox.innerHTML = state.feedbackList.slice(0, 3).map((f) => `
      <div class="fb-item"><strong>${f.id} · ${f.category} (${f.rating}★)</strong><div>${f.message}</div></div>`).join("");
  }

  // =====================================================
  // SLOT 5: PROFILE (CLERK AUTH + SUPABASE)
  // =====================================================
  function initSlot5Profile() {
    document.getElementById("toggleBackendConfigBtn").addEventListener("click", () => {
      const card = document.getElementById("backendConfigCard");
      card.hidden = !card.hidden;
      document.getElementById("cfgClerkKey").value = state.config.clerkPublishableKey || "";
      document.getElementById("cfgSupaUrl").value = state.config.supabaseUrl || "";
      document.getElementById("cfgSupaKey").value = state.config.supabaseAnonKey || "";
      document.getElementById("cfgStripePk").value = state.config.stripePublishableKey || "";
      document.getElementById("cfgStripeEndpoint").value = state.config.stripeCheckoutEndpoint || "";
    });

    document.getElementById("saveBackendConfigBtn").addEventListener("click", async () => {
      state.config = {
        clerkPublishableKey: document.getElementById("cfgClerkKey").value.trim(),
        supabaseUrl: document.getElementById("cfgSupaUrl").value.trim(),
        supabaseAnonKey: document.getElementById("cfgSupaKey").value.trim(),
        stripePublishableKey: document.getElementById("cfgStripePk").value.trim(),
        stripeCheckoutEndpoint: document.getElementById("cfgStripeEndpoint").value.trim()
      };
      persist();
      const supaOk = initSupabaseClient();
      await loadClerkIfConfigured();
      document.getElementById("backendStatusText").textContent = supaOk ? "Connected to Supabase!" : "Saved! Add valid Supabase URL & Key for live DB.";
      showToast("Backend configuration saved");
    });

    document.getElementById("demoSignInForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("authName").value.trim();
      const email = document.getElementById("authEmail").value.trim();
      if (!name || !email) return;
      state.user = {
        id: "user_demo_" + btoa(email).replace(/[^a-zA-Z0-9]/g, "").slice(0, 10),
        name,
        email,
        dietaryPref: "Pure Veg",
        mode: "clerk-demo"
      };
      persist();
      await dbUpsertProfile(state.user);
      renderProfileSlot();
      showToast(`Signed in as ${name}`);
    });

    document.querySelectorAll("#dietaryChips .choice-chip").forEach((chip) => {
      chip.addEventListener("click", async () => {
        if (!state.user) return;
        state.user.dietaryPref = chip.dataset.diet;
        persist();
        await dbUpsertProfile(state.user);
        renderProfileSlot();
        showToast(`Preference updated: ${state.user.dietaryPref}`);
      });
    });

    document.getElementById("signOutBtn").addEventListener("click", async () => {
      if (clerkInstance && clerkInstance.signOut) {
        try { await clerkInstance.signOut(); } catch {}
      }
      state.user = null;
      persist();
      renderProfileSlot();
      showToast("Signed out");
    });
  }

  function renderProfileSlot() {
    const signedOut = document.getElementById("demoAuthSignedOut");
    const signedIn = document.getElementById("signedInProfileView");
    const mountBox = document.getElementById("clerkMountBox");

    if (clerkInstance && !state.user) {
      signedOut.hidden = true;
      signedIn.hidden = true;
      mountBox.innerHTML = "";
      try { clerkInstance.mountSignIn(mountBox); } catch { signedOut.hidden = false; }
    } else if (state.user) {
      mountBox.innerHTML = "";
      signedOut.hidden = true;
      signedIn.hidden = false;
      const initials = state.user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
      document.getElementById("profileAvatar").textContent = initials || "TM";
      document.getElementById("profileDisplayName").textContent = state.user.name;
      document.getElementById("profileDisplayEmail").textContent = state.user.email;
      document.getElementById("authModeBadge").textContent = state.user.mode === "clerk-live" ? "Clerk Live Session ✓" : "Clerk Auth (Demo Ready)";
      document.querySelectorAll("#dietaryChips .choice-chip").forEach((c) => {
        c.classList.toggle("is-active", c.dataset.diet === (state.user.dietaryPref || "Pure Veg"));
      });
    } else {
      mountBox.innerHTML = "";
      signedOut.hidden = false;
      signedIn.hidden = true;
    }

    const ordersBox = document.getElementById("profileOrdersList");
    ordersBox.innerHTML = state.orderHistory.length === 0
      ? `<p class="muted-copy">Your placed QR &amp; table orders will appear here.</p>`
      : state.orderHistory.map((o) => `
          <div class="past-order-card">
            <div>
              <strong>${o.order_code} · Table ${o.table_code}</strong>
              <div class="muted-copy">${o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</div>
            </div>
            <div style="text-align:right">
              <strong>${fmt(o.total_inr)}</strong>
              <div class="mini-badge">${o.status.toUpperCase()}</div>
            </div>
          </div>`).join("");
  }

  // =====================================================
  // BOOTSTRAP
  // =====================================================
  initSupabaseClient();
  loadClerkIfConfigured();
  initSlot1Home();
  initSlot2ScannerAndMenu();
  initSlot3Track();
  initSlot4Support();
  initSlot5Profile();
  updateFloatingCart();
})();
