/**
 * Supplier Price Lists - MVP Application
 */

(function () {
  'use strict';

  // State
  let state = {
    showNetCost: false,
    selectedSupplier: null,
    selectedOptions: {},
    currentProfile: null,
    favorites: [],
    profiles: JSON.parse(localStorage.getItem('supplierProfiles') || '[]')
  };

  // DOM refs
  const els = {};

  function init() {
    cacheElements();
    bindEvents();
    populateSuppliers();
    renderProductOptions();
    loadProfileSelect();
    renderProducts();
  }

  function cacheElements() {
    els.privacySwitch = document.getElementById('privacySwitch');
    els.privacyLabel = document.getElementById('privacyLabel');
    els.supplierSelect = document.getElementById('supplierSelect');
    els.productOptions = document.getElementById('productOptions');
    els.productSearch = document.getElementById('productSearch');
    els.productGrid = document.getElementById('productGrid');
    els.profileName = document.getElementById('profileName');
    els.createProfileBtn = document.getElementById('createProfileBtn');
    els.profileSelect = document.getElementById('profileSelect');
    els.favoritesSection = document.getElementById('favoritesSection');
    els.favoritesList = document.getElementById('favoritesList');
    els.favoriteCount = document.getElementById('favoriteCount');
    els.generateReportBtn = document.getElementById('generateReportBtn');
    els.reportModal = document.getElementById('reportModal');
    els.reportContent = document.getElementById('reportContent');
    els.closeReportBtn = document.getElementById('closeReportBtn');
    els.copyReportBtn = document.getElementById('copyReportBtn');
    els.importCsvBtn = document.getElementById('importCsvBtn');
    els.csvInput = document.getElementById('csvInput');
  }

  function bindEvents() {
    els.privacySwitch.addEventListener('click', togglePrivacy);
    els.supplierSelect.addEventListener('change', onSupplierChange);
    els.productSearch.addEventListener('input', debounce(renderProducts, 200));
    els.createProfileBtn.addEventListener('click', createProfile);
    els.profileSelect.addEventListener('change', loadProfile);
    els.generateReportBtn.addEventListener('click', generateReport);
    els.closeReportBtn.addEventListener('click', () => els.reportModal.classList.remove('active'));
    els.copyReportBtn.addEventListener('click', copyReport);
    els.importCsvBtn.addEventListener('click', () => els.csvInput.click());
    els.csvInput.addEventListener('change', handleCsvImport);

    els.reportModal.addEventListener('click', (e) => {
      if (e.target === els.reportModal) els.reportModal.classList.remove('active');
    });
  }

  function togglePrivacy() {
    state.showNetCost = !state.showNetCost;
    els.privacySwitch.classList.toggle('internal', state.showNetCost);
    els.privacyLabel.textContent = state.showNetCost ? 'Net Cost' : 'Retail Price';
    renderProducts();
    updateFavoritesDisplay();
  }

  function onSupplierChange() {
    const id = els.supplierSelect.value;
    state.selectedSupplier = id ? DEMO_SUPPLIERS.find(s => s.id === id) : null;
    state.selectedOptions = {};
    renderProductOptions();
    renderProducts();
  }

  function renderProductOptions() {
    els.productOptions.innerHTML = '';
    if (!state.selectedSupplier) return;

    const supplierProducts = DEMO_PRODUCTS.filter(p => p.supplierId === state.selectedSupplier.id);
    const mergedOptions = {};
    supplierProducts.forEach(p => {
      if (p.options) {
        for (const [key, vals] of Object.entries(p.options)) {
          if (!mergedOptions[key]) mergedOptions[key] = new Set();
          vals.forEach(v => mergedOptions[key].add(v));
        }
      }
    });

    for (const [key, valueSet] of Object.entries(mergedOptions)) {
      const values = [...valueSet].sort();
      const group = document.createElement('div');
      group.className = 'option-group';
      const label = document.createElement('label');
      label.textContent = key.charAt(0).toUpperCase() + key.slice(1);
      const select = document.createElement('select');
      select.className = 'select';
      select.dataset.option = key;
      select.innerHTML = '<option value="">Any</option>' + values.map(v => `<option value="${v}">${v}</option>`).join('');
      select.addEventListener('change', () => {
        state.selectedOptions[key] = select.value || null;
        renderProducts();
      });
      group.appendChild(label);
      group.appendChild(select);
      els.productOptions.appendChild(group);
    }
  }

  function getFilteredProducts() {
    let list = [...DEMO_PRODUCTS];
    const q = (els.productSearch?.value || '').trim().toLowerCase();

    if (state.selectedSupplier) {
      list = list.filter(p => p.supplierId === state.selectedSupplier.id);
    }

    if (q) {
      list = list.filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.itemNumber || '').toLowerCase().includes(q)
      );
    }

    const size = state.selectedOptions.size;
    const finish = state.selectedOptions.finish;
    if (size) list = list.filter(p => p.options?.size?.includes(size));
    if (finish) list = list.filter(p => p.options?.finish?.includes(finish));

    return list;
  }

  function calculatePrice(product) {
    const supplier = DEMO_SUPPLIERS.find(s => s.id === product.supplierId);
    if (!supplier) return { netCost: 0, retail: 0, original: product.basePrice };

    const discounts = SUPPLIER_DISCOUNTS[supplier.name] || [0];
    let price = product.basePrice;
    for (const d of discounts) {
      price *= (1 - d / 100);
    }
    price *= EUR_TO_USD;
    price *= (1 + TARIFF_RATE);
    const netCost = Math.round(price * 100) / 100;
    const retail = Math.round(netCost * (1 + RETAIL_MARKUP) * 100) / 100;

    return { netCost, retail, original: product.basePrice };
  }

  function renderProducts() {
    const products = getFilteredProducts();
    els.productGrid.innerHTML = '';

    products.forEach((product, i) => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.style.animationDelay = `${i * 0.03}s`;

      const price = calculatePrice(product);
      const displayPrice = state.showNetCost ? price.netCost : price.retail;
      const favId = getFavoriteId(product);
      const isFav = state.favorites.some(f => f.id === favId);

      if (isFav) card.classList.add('favorite');

      card.innerHTML = `
        <div class="product-card-header">
          <span class="product-name">${escapeHtml(product.name)}</span>
          <button type="button" class="product-fav-btn" data-product-id="${product.id}" data-options="${escapeHtml(JSON.stringify(getSelectedOptionsForProduct(product)))}" title="Add to favorites">${isFav ? '★' : '☆'}</button>
        </div>
        <div class="product-item">${escapeHtml(product.itemNumber)}</div>
        <div class="product-price">$${displayPrice.toFixed(2)}</div>
        <div class="product-original">€${price.original} list</div>
      `;

      card.querySelector('.product-fav-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(product, getSelectedOptionsForProduct(product));
      });

      els.productGrid.appendChild(card);
    });
  }

  function getSelectedOptionsForProduct(product) {
    const opts = {};
    if (product.options) {
      for (const [k, v] of Object.entries(product.options)) {
        const sel = state.selectedOptions[k];
        opts[k] = sel && v.includes(sel) ? sel : (v[0] || null);
      }
    }
    return opts;
  }

  function getFavoriteId(product, options = {}) {
    const opts = Object.keys(options).length ? options : getSelectedOptionsForProduct(product);
    return `${product.id}-${JSON.stringify(opts)}`;
  }

  function toggleFavorite(product, options) {
    const id = getFavoriteId(product, options);
    const idx = state.favorites.findIndex(f => f.id === id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
    } else {
      const price = calculatePrice(product);
      state.favorites.push({
        id,
        productId: product.id,
        product,
        options,
        netCost: price.netCost,
        retail: price.retail,
        itemNumber: product.itemNumber,
        name: product.name,
        supplierName: DEMO_SUPPLIERS.find(s => s.id === product.supplierId)?.name || ''
      });
    }
    if (state.currentProfile) {
      state.currentProfile.favorites = [...state.favorites];
      saveProfiles();
    }
    renderProducts();
    updateFavoritesDisplay();
  }

  function updateFavoritesDisplay() {
    els.favoritesList.innerHTML = '';
    els.favoriteCount.textContent = `(${state.favorites.length})`;
    els.generateReportBtn.disabled = state.favorites.length === 0;

    state.favorites.forEach(fav => {
      const displayPrice = state.showNetCost ? fav.netCost : fav.retail;
      const item = document.createElement('div');
      item.className = 'favorite-item';
      item.innerHTML = `
        <span>${escapeHtml(fav.name)} (${escapeHtml(fav.itemNumber)})</span>
        <span class="price">$${displayPrice.toFixed(2)}</span>
        <button type="button" class="favorite-remove" data-fav-id="${escapeHtml(fav.id)}">&times;</button>
      `;
      item.querySelector('.favorite-remove').addEventListener('click', () => {
        state.favorites = state.favorites.filter(f => f.id !== fav.id);
        if (state.currentProfile) {
          state.currentProfile.favorites = [...state.favorites];
          saveProfiles();
        }
        updateFavoritesDisplay();
        renderProducts();
      });
      els.favoritesList.appendChild(item);
    });
  }

  function createProfile() {
    const name = (els.profileName.value || '').trim();
    if (!name) return;
    const profile = {
      id: 'p-' + Date.now(),
      name,
      favorites: [...state.favorites]
    };
    state.profiles.push(profile);
    state.currentProfile = profile;
    saveProfiles();
    loadProfileSelect();
    els.profileSelect.value = profile.id;
    els.profileName.value = '';
  }

  function loadProfileSelect() {
    els.profileSelect.innerHTML = '<option value="">Load profile...</option>' +
      state.profiles.map(p => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
  }

  function loadProfile() {
    const id = els.profileSelect.value;
    if (!id) {
      state.currentProfile = null;
      state.favorites = [];
    } else {
      const p = state.profiles.find(x => x.id === id);
      if (p) {
        state.currentProfile = p;
        state.favorites = [...(p.favorites || [])];
      }
    }
    updateFavoritesDisplay();
    renderProducts();
  }

  function saveProfiles() {
    localStorage.setItem('supplierProfiles', JSON.stringify(state.profiles));
  }

  function generateReport() {
    if (state.favorites.length === 0) return;

    const lines = [];
    const profileName = state.currentProfile?.name || 'Estimate';
    lines.push(`ESTIMATE SUMMARY - ${profileName.toUpperCase()}`);
    lines.push('='.repeat(50));
    lines.push('');

    let total = 0;
    state.favorites.forEach((f, i) => {
      const price = state.showNetCost ? f.netCost : f.retail;
      total += price;
      const opts = Object.keys(f.options || {}).length ? ` (${Object.values(f.options || {}).join(', ')})` : '';
      lines.push(`${i + 1}. ${f.name} - ${f.itemNumber}${opts}`);
      lines.push(`   Supplier: ${f.supplierName}`);
      lines.push(`   Price: $${price.toFixed(2)}`);
      lines.push('');
    });

    lines.push('-'.repeat(50));
    lines.push(`TOTAL: $${total.toFixed(2)}`);
    lines.push('');
    lines.push(`Generated: ${new Date().toLocaleString()}`);

    els.reportContent.textContent = lines.join('\n');
    els.reportModal.classList.add('active');
  }

  function copyReport() {
    const text = els.reportContent.textContent;
    navigator.clipboard.writeText(text).then(() => {
      const btn = els.copyReportBtn;
      const orig = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = orig; }, 1500);
    });
  }

  function handleCsvImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result || '';
        const rows = parseCSV(text);
        if (rows.length < 2) {
          alert('CSV must have header row and at least one data row.');
          return;
        }
        const imported = importFromCSV(rows);
        if (imported.length > 0) {
          DEMO_PRODUCTS.push(...imported);
          DEMO_SUPPLIERS.forEach(s => {
            if (!DEMO_PRODUCTS.some(p => p.supplierId === s.id)) return;
          });
          renderProducts();
          alert(`Imported ${imported.length} product(s).`);
        } else {
          alert('Could not parse CSV. Expected columns: Company, Product/Item, Price, and optional Size, Finish.');
        }
      } catch (err) {
        alert('Error importing CSV: ' + err.message);
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  }

  function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(Boolean);
    return lines.map(line => {
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '"') {
          inQuotes = !inQuotes;
        } else if ((c === ',' && !inQuotes) || (c === '\t' && !inQuotes)) {
          result.push(current.trim());
          current = '';
        } else {
          current += c;
        }
      }
      result.push(current.trim());
      return result;
    });
  }

  function importFromCSV(rows) {
    const header = rows[0].map(h => (h || '').toLowerCase().trim());
    const companyIdx = header.findIndex(h => /company|supplier/.test(h));
    const productIdx = header.findIndex(h => /product|item|name|description/.test(h));
    const priceIdx = header.findIndex(h => /price|cost/.test(h));
    const sizeIdx = header.findIndex(h => /size/.test(h));
    const finishIdx = header.findIndex(h => /finish|material/.test(h));

    if (companyIdx < 0 || productIdx < 0 || priceIdx < 0) return [];

    const products = [];
    const seenSuppliers = new Set(DEMO_SUPPLIERS.map(s => s.name));

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const company = (row[companyIdx] || '').trim();
      const productName = (row[productIdx] || '').trim();
      const price = parseFloat((row[priceIdx] || '0').replace(/[^0-9.]/g, '')) || 0;
      if (!company || !productName) continue;

      let supplier = DEMO_SUPPLIERS.find(s => s.name === company);
      if (!supplier) {
        const newId = 'supplier-' + (DEMO_SUPPLIERS.length + 1);
        supplier = { id: newId, name: company };
        DEMO_SUPPLIERS.push(supplier);
        SUPPLIER_DISCOUNTS[company] = SUPPLIER_DISCOUNTS[company] || [40];
      }

      const options = {};
      if (sizeIdx >= 0 && row[sizeIdx]) options.size = [row[sizeIdx].trim()];
      if (finishIdx >= 0 && row[finishIdx]) options.finish = [row[finishIdx].trim()];

      products.push({
        id: 'import-' + Date.now() + '-' + i,
        supplierId: supplier.id,
        itemNumber: productName.slice(0, 20),
        name: productName,
        basePrice: price,
        options: Object.keys(options).length ? options : { size: ['Standard'], finish: ['Standard'] }
      });
    }

    return products;
  }

  function escapeHtml(s) {
    if (s == null) return '';
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function debounce(fn, ms) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  // Populate supplier dropdown
  function populateSuppliers() {
    els.supplierSelect.innerHTML = '<option value="">Select supplier...</option>' +
      DEMO_SUPPLIERS.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');
  }

  init();
})();
