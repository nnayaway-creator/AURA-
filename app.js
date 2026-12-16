class AURAPlatformEngine {
  constructor() {
    this.backendUrl = "https://knsaaxtsmzobvwjvqrev.supabase.co/functions/v1/aura-api";
    this.activeTab = "AURA_BOUNTIES";
    this.selectedField = "ALL";
    this.edgeConnected = false;

    this.user = {
      id: localStorage.getItem("aura_uid") || "11111111-1111-1111-1111-111111111111",
      username: localStorage.getItem("aura_username") || "Verified_Builder",
      realMoneyWalletUSD: 24.50,
      auraBalance: 145,
      competencyScore: 18.5
    };

    this.bounties = [
      {
        id: "esc-101",
        field: "LANGUAGES_VOCATIONAL",
        title: "Solar Inverter Wiring & Fault-Check Demonstration",
        creator: "@Chinedu_Solar",
        deliveryMode: "REAL-LIFE CRAFT / VIDEO PROOF",
        grossUSD: 25.00,
        netUSD: 22.50,
        status: "OPEN",
        note: "Show step-by-step load test and voltage readings. 90% ($22.50) releases straight to solver on verification."
      },
      {
        id: "esc-102",
        field: "STEM",
        title: "Clean & Structure Local Market Pricing Sheet (CSV)",
        creator: "@Amina_Ops",
        deliveryMode: "DIGITAL PIECE",
        grossUSD: 20.00,
        netUSD: 18.00,
        status: "OPEN",
        note: "Deliver clean columns with zero duplicate rows. 90% ($18.00) locked in escrow."
      },
      {
        id: "esc-103",
        field: "LANGUAGES_VOCATIONAL",
        title: "Tailoring Pattern Grading & Measurement Blueprint",
        creator: "@Kemi_Studio",
        deliveryMode: "REAL-LIFE CRAFT",
        grossUSD: 15.00,
        netUSD: 13.50,
        status: "PENDING_VERIFICATION",
        note: "Submitted for peer verification (+25 AURA effort credit for verifying)."
      }
    ];

    this.farmAssets = [
      {
        id: "farm-201",
        field: "LANGUAGES_VOCATIONAL",
        title: "Custom Leather & Footwear Pattern Pack (Physical + Printable)",
        creator: "@Emeka_Craft",
        type: "VOCATIONAL_BLUEPRINT",
        mode: "REAL-LIFE CRAFT",
        priceUSD: 6.00,
        stage: "HARVEST_MARKET",
        stakedAura: 90,
        sales: 18
      },
      {
        id: "farm-202",
        field: "BUSINESS_ECONOMIC_DEV",
        title: "Daily Inventory, Profit & Payout Tracker Spreadsheet",
        creator: "@Zainab_Trade",
        type: "TEMPLATE",
        mode: "DIGITAL PIECE",
        priceUSD: 5.00,
        stage: "HARVEST_MARKET",
        stakedAura: 75,
        sales: 22
      },
      {
        id: "farm-203",
        field: "LANGUAGES_VOCATIONAL",
        title: "Generator & Small Engine Troubleshooting Field Guide",
        creator: "@Tunde_Mech",
        type: "VOCATIONAL_BLUEPRINT",
        mode: "REAL-LIFE CRAFT",
        priceUSD: 4.50,
        stage: "SEED_PLOT",
        stakedAura: 35,
        sales: 0
      }
    ];

    this.commonsPosts = [
      {
        id: "post-301",
        author: "@Emeka_Craft",
        field: "LANGUAGES_VOCATIONAL",
        type: "FARM_DROP",
        content: "Listed my Custom Footwear Pattern Pack in Craft Market. 18 buyers already—back it with 5 AURA to earn 2% curator yield on every sale.",
        vouches: 24,
        vouchedByMe: false,
        time: "12m ago"
      },
      {
        id: "post-302",
        author: "@Amina_Ops",
        field: "STEM",
        type: "MILESTONE_WIN",
        content: "Delivered a verified data cleanup task and withdrew $18.00 directly. Real effort pays here.",
        vouches: 37,
        vouchedByMe: false,
        time: "48m ago"
      }
    ];

    this.chatMessages = [
      {
        sender: "SYSTEM",
        text: "Protected Deal Room active. Buyers and makers settle terms here—external phone numbers, emails, and links are auto-masked until escrow clears.",
        time: "09:15 AM"
      },
      {
        sender: "@Chinedu_Solar",
        text: "Ready to fund the $25.00 solar wiring milestone as soon as you confirm your measurement tools.",
        time: "09:18 AM"
      }
    ];

    this.init();
  }

  async init() {
    this.renderHUD();
    this.renderActiveView();
    await this.checkBackendHealth();
  }

  async checkBackendHealth() {
    const badge = document.getElementById("edge-status-badge");
    try {
      const res = await fetch(`${this.backendUrl}/api/v1/health`);
      if (res.ok) {
        this.edgeConnected = true;
        if (badge) {
          badge.textContent = "LIVE DB CONNECTED";
          badge.style.color = "#10b981";
        }
        return;
      }
    } catch (_err) {
      // Fallback gracefully to local interactive mode if Edge Function is not deployed yet
    }
    this.edgeConnected = false;
    if (badge) {
      badge.textContent = "WEB2 PREVIEW MODE";
      badge.style.color = "#f59e0b";
    }
  }

  announce(msg) {
    const el = document.getElementById("aria-live-announcer");
    if (el) el.textContent = msg;
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll("[data-nav-tab]").forEach((btn) => {
      const selected = btn.getAttribute("data-nav-tab") === tab;
      btn.setAttribute("aria-selected", selected ? "true" : "false");
      btn.classList.toggle("active-tab", selected);
    });
    this.renderActiveView();
    this.announce(`Opened ${tab.replace("_", " ")}`);
  }

  filterField(field) {
    this.selectedField = field;
    this.renderActiveView();
  }

  renderHUD() {
    const walletEl = document.getElementById("hud-real-wallet");
    const auraEl = document.getElementById("hud-aura-balance");
    const acctEl = document.getElementById("hud-account-name");
    if (walletEl) walletEl.textContent = `$${this.user.realMoneyWalletUSD.toFixed(2)}`;
    if (auraEl) auraEl.textContent = `${this.user.auraBalance} AURA`;
    if (acctEl) acctEl.textContent = `@${this.user.username}`;
  }

  renderActiveView() {
    const container = document.getElementById("workspace-container");
    if (!container) return;

    if (this.activeTab === "AURA_BOUNTIES") {
      const list = this.selectedField === "ALL"
        ? this.bounties
        : this.bounties.filter((b) => b.field === this.selectedField);

      container.innerHTML = `
        <div class="section-header">
          <h2>Paid Effort & Talent Tasks</h2>
          <button type="button" class="btn-secondary" onclick="window.AURA.createDemoMilestone()">+ Post Task ($5)</button>
        </div>
        ${list.map((b) => `
          <article class="card">
            <div class="badge-row">
              <span class="badge badge-gold">${b.deliveryMode}</span>
              <span class="badge">${b.status}</span>
            </div>
            <h3>${b.title}</h3>
            <p class="muted">Client Account: <strong>${b.creator}</strong></p>
            <div class="note-box">${b.note}</div>
            <div class="meta-row">
              <span>Escrow Total: <strong>$${b.grossUSD.toFixed(2)}</strong></span>
              <span>Your Payout (90%): <strong>$${b.netUSD.toFixed(2)}</strong></span>
            </div>
            ${b.status === "OPEN"
              ? `<button type="button" onclick="window.AURA.claimMilestone('${b.id}')">Accept & Deliver Work ($${b.netUSD.toFixed(2)})</button>`
              : `<button type="button" class="btn-audit" onclick="window.AURA.verifyMilestone('${b.id}')">Verify Delivery (+25 AURA)</button>`
            }
          </article>
        `).join("")}
      `;
    } else if (this.activeTab === "FARM_MARKET") {
      const list = this.selectedField === "ALL"
        ? this.farmAssets
        : this.farmAssets.filter((a) => a.field === this.selectedField);

      container.innerHTML = `
        <div class="section-header">
          <h2>Craft & Digital Pieces Market</h2>
          <button type="button" class="btn-secondary" onclick="window.AURA.plantDemoAsset()">+ List Craft / File</button>
        </div>
        ${list.map((a) => `
          <article class="card farm-card">
            <div class="badge-row">
              <span class="badge badge-gold">${a.mode}</span>
              <span class="badge">${a.stage.replace("_", " ")}</span>
              <span class="badge">${a.type}</span>
            </div>
            <h3>${a.title}</h3>
            <p class="muted">Maker: <strong>${a.creator}</strong> • Backed: <strong>${a.stakedAura} AURA</strong> • Sold: ${a.sales}</p>
            <div class="note-box">Makers keep 90% of every sale. Backers who stake 5 AURA earn a 2% yield share on sales.</div>
            <div class="action-row split">
              <button type="button" class="btn-secondary" onclick="window.AURA.stakeFarm('${a.id}')">Back Craft (5 AURA)</button>
              <button type="button" onclick="window.AURA.buyAsset('${a.id}', ${a.priceUSD})">Buy Piece ($${a.priceUSD.toFixed(2)})</button>
            </div>
          </article>
        `).join("")}
      `;
    } else if (this.activeTab === "THE_COMMONS") {
      container.innerHTML = `
        <div class="section-header">
          <h2>Proof of Work & Releases</h2>
        </div>
        <form class="composer-box" onsubmit="event.preventDefault(); window.AURA.addCommonsPost();">
          <label for="commons-input" class="sr-only">Post proof of work or new craft release</label>
          <textarea id="commons-input" rows="2" placeholder="Post a finished craft, completed task, or digital piece for buyers..." required></textarea>
          <button type="submit">Publish Proof</button>
        </form>
        ${this.commonsPosts.map((p) => `
          <article class="card">
            <div class="badge-row">
              <strong>${p.author}</strong>
              <span class="badge badge-gold">${p.type}</span>
              <span class="muted">${p.time}</span>
            </div>
            <p class="post-text">${p.content}</p>
            <div class="action-row split">
              <button type="button" class="btn-secondary" onclick="window.AURA.vouchCommons('${p.id}')">
                ${p.vouchedByMe ? "Backed (+1 AURA)" : `Back Maker (+1 AURA) • ${p.vouches}`}
              </button>
              <button type="button" class="btn-secondary" onclick="window.AURA.switchTab('DEAL_CHAT')">Open Deal Room</button>
            </div>
          </article>
        `).join("")}
      `;
    } else if (this.activeTab === "DEAL_CHAT") {
      container.innerHTML = `
        <div class="section-header">
          <h2>Protected Deal Room</h2>
        </div>
        <div class="chat-feed" role="log" aria-live="polite">
          ${this.chatMessages.map((m) => `
            <div class="chat-bubble ${m.sender === "SYSTEM" ? "system-msg" : ""}">
              <div class="chat-meta"><strong>${m.sender}</strong><span>${m.time}</span></div>
              <p>${m.text}</p>
            </div>
          `).join("")}
        </div>
        <form class="chat-form" onsubmit="event.preventDefault(); window.AURA.sendChat();">
          <label for="chat-input" class="sr-only">Message</label>
          <input id="chat-input" type="text" placeholder="Agree on deliverables and payout..." required />
          <button type="submit">Send</button>
        </form>
      `;
    } else if (this.activeTab === "WALLET") {
      container.innerHTML = `
        <div class="section-header">
          <h2>Known Account & Cash Payout</h2>
        </div>
        <div class="card">
          <h3>Account Handle</h3>
          <p class="muted">Your identity is visible to buyers and clients so your wins and payouts stay tied to you.</p>
          <label for="account-handle-input" class="field-label">Your Public Maker/Earner Name</label>
          <input id="account-handle-input" type="text" value="${this.user.username}" />
          <button type="button" class="btn-secondary top-gap" onclick="window.AURA.saveAccountName()">Save Known Account Name</button>
        </div>
        <div class="card">
          <h3>Withdrawable Cash: $${this.user.realMoneyWalletUSD.toFixed(2)}</h3>
          <p class="muted">Minimum payout: <strong>$1.00</strong> • Effort Reputation: <strong>${this.user.auraBalance} AURA</strong></p>
          <label for="payout-dest" class="field-label">Bank Account / Mobile Money / Payout Destination</label>
          <input id="payout-dest" type="text" placeholder="Enter bank account number or payout ID" />
          <button type="button" class="top-gap" onclick="window.AURA.withdrawDemo()">Withdraw Cash ($1.00 Min)</button>
        </div>
      `;
    }
  }

  saveAccountName() {
    const val = document.getElementById("account-handle-input")?.value.trim().replace(/\s+/g, "_");
    if (!val) return;
    this.user.username = val;
    localStorage.setItem("aura_username", val);
    this.renderHUD();
    this.announce(`Saved known account @${val}`);
  }

  createDemoMilestone() {
    if (this.user.realMoneyWalletUSD < 5) {
      this.announce("Need at least $5.00 balance.");
      return;
    }
    this.user.realMoneyWalletUSD -= 5;
    this.bounties.unshift({
      id: "esc-" + Date.now(),
      field: this.selectedField === "ALL" ? "LANGUAGES_VOCATIONAL" : this.selectedField,
      title: "Custom Craft / Practical Deliverable Task",
      creator: `@${this.user.username}`,
      deliveryMode: "REAL-LIFE CRAFT / DIGITAL",
      grossUSD: 5.00,
      netUSD: 4.50,
      status: "OPEN",
      note: "$4.50 (90%) locked for earner; $0.50 (10%) platform fee."
    });
    this.renderHUD();
    this.renderActiveView();
    this.announce("Funded $5.00 milestone.");
  }

  claimMilestone(id) {
    const item = this.bounties.find((b) => b.id === id);
    if (!item) return;
    item.status = "PENDING_VERIFICATION";
    this.renderActiveView();
    this.announce("Work submitted for verification.");
  }

  async verifyMilestone(id) {
    const item = this.bounties.find((b) => b.id === id);
    if (!item) return;
    item.status = "SETTLED_RELEASED";
    this.user.realMoneyWalletUSD += item.netUSD;
    this.user.auraBalance += 25;
    this.renderHUD();
    this.renderActiveView();
    this.announce(`Verified! Paid $${item.netUSD.toFixed(2)} + 25 AURA.`);

    if (this.edgeConnected) {
      fetch(`${this.backendUrl}/api/v1/aura/audit-vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          escrow_id: id,
          solver_id: this.user.id,
          net_escrow_usd: item.netUSD,
          auditor_ids: [],
          vote: "APPROVE"
        })
      }).catch(() => {});
    }
  }

  plantDemoAsset() {
    this.farmAssets.unshift({
      id: "farm-" + Date.now(),
      field: this.selectedField === "ALL" ? "LANGUAGES_VOCATIONAL" : this.selectedField,
      title: "Custom Craft Blueprint & Digital Kit",
      creator: `@${this.user.username}`,
      type: "VOCATIONAL_BLUEPRINT",
      mode: "REAL-LIFE CRAFT + DIGITAL",
      priceUSD: 4.00,
      stage: "SEED_PLOT",
      stakedAura: 5,
      sales: 0
    });
    this.renderActiveView();
    this.announce("Listed new piece in Craft Market.");
  }

  async stakeFarm(id) {
    if (this.user.auraBalance < 5) return;
    const asset = this.farmAssets.find((a) => a.id === id);
    if (!asset) return;
    this.user.auraBalance -= 5;
    asset.stakedAura += 5;
    if (asset.stakedAura >= 50) asset.stage = "HARVEST_MARKET";
    this.renderHUD();
    this.renderActiveView();
    this.announce("Backed with 5 AURA.");

    if (this.edgeConnected) {
      fetch(`${this.backendUrl}/api/v1/farm/stake-curation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asset_id: id,
          curator_id: this.user.id,
          stake_aura: 5
        })
      }).catch(() => {});
    }
  }

  buyAsset(id, price) {
    if (this.user.realMoneyWalletUSD < price) return;
    const asset = this.farmAssets.find((a) => a.id === id);
    if (!asset) return;
    this.user.realMoneyWalletUSD -= price;
    asset.sales += 1;
    this.renderHUD();
    this.renderActiveView();
    this.announce(`Purchased ${asset.title}.`);
  }

  addCommonsPost() {
    const input = document.getElementById("commons-input");
    if (!input || !input.value.trim()) return;
    this.commonsPosts.unshift({
      id: "post-" + Date.now(),
      author: `@${this.user.username}`,
      field: this.selectedField === "ALL" ? "LANGUAGES_VOCATIONAL" : this.selectedField,
      type: "MILESTONE_WIN",
      content: input.value.trim(),
      vouches: 1,
      vouchedByMe: false,
      time: "Just now"
    });
    input.value = "";
    this.renderActiveView();
    this.announce("Published proof of work.");
  }

  vouchCommons(id) {
    const post = this.commonsPosts.find((p) => p.id === id);
    if (!post || post.vouchedByMe || this.user.auraBalance < 1) return;
    this.user.auraBalance -= 1;
    post.vouches += 1;
    post.vouchedByMe = true;
    this.renderHUD();
    this.renderActiveView();
    this.announce("Backed maker with +1 AURA.");
  }

  async sendChat() {
    const input = document.getElementById("chat-input");
    if (!input || !input.value.trim()) return;
    const raw = input.value.trim();
    const clean = raw
      .replace(/(\+?\d[\d\s\-().]{7,}\d)/g, "[CONTACT REDACTED]")
      .replace(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi, "[EMAIL REDACTED]")
      .replace(/(https?:\/\/[^\s]+|t\.me\/[^\s]+|wa\.me\/[^\s]+)/gi, "[LINK REDACTED]");

    this.chatMessages.push({
      sender: `@${this.user.username}`,
      text: clean,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
    input.value = "";
    this.renderActiveView();

    if (this.edgeConnected) {
      fetch(`${this.backendUrl}/api/v1/social/send-message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel_type: "ESCROW_DEAL_ROOM",
          sender_id: this.user.id,
          body: raw
        })
      }).catch(() => {});
    }
  }

  withdrawDemo() {
    if (this.user.realMoneyWalletUSD < 1.00) {
      this.announce("Minimum withdrawal is $1.00.");
      return;
    }
    const dest = document.getElementById("payout-dest")?.value.trim();
    if (!dest) {
      this.announce("Enter a payout destination first.");
      return;
    }
    const amount = this.user.realMoneyWalletUSD;
    this.user.realMoneyWalletUSD = 0;
    this.renderHUD();
    this.renderActiveView();
    this.announce(`Queued $${amount.toFixed(2)} payout to ${dest}.`);
  }
}

window.AURA = new AURAPlatformEngine();
