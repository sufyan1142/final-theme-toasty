/* Toasty Keeps — Shopify Online Store 2.0 Interactive Script
   Handles: Ajax Cart Drawer, Search & Mobile Drawers, Product Gallery & Gift Note,
   Optional Basket Selector, and the 4-Step Custom Basket Builder.
*/

(function () {
  'use strict';

  var cfg = window.ToastyTheme || {};
  var routes = cfg.routes || {
    cart: '/cart',
    cartAdd: '/cart/add',
    cartChange: '/cart/change',
    cartUpdate: '/cart/update',
    search: '/search',
    predictiveSearch: '/search/suggest'
  };

  function formatMoney(cents) {
    var amount = Math.round((cents || 0) / 100);
    var currency = cfg.currency || 'PKR';
    return currency + ' ' + amount.toLocaleString('en-US');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ----------------------------------------------------------------------
     Drawers (native <dialog>)
     ---------------------------------------------------------------------- */
  function openDialog(id) {
    var el = document.getElementById(id);
    if (el && typeof el.showModal === 'function' && !el.open) {
      el.showModal();
    }
  }

  function closeDialog(el) {
    if (el && el.open) el.close();
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open-drawer]');
    if (opener) {
      e.preventDefault();
      var targetId = opener.getAttribute('data-open-drawer');
      if (targetId === 'cart-drawer') refreshCartDrawer();
      openDialog(targetId);
      return;
    }

    var closer = e.target.closest('[data-close-drawer]');
    if (closer) {
      closeDialog(closer.closest('dialog'));
      return;
    }

    if (e.target.tagName === 'DIALOG') {
      var rect = e.target.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        closeDialog(e.target);
      }
    }
  });

  /* ----------------------------------------------------------------------
     Ajax Cart Drawer
     ---------------------------------------------------------------------- */
  function updateBagCounts(count) {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = count > 0 ? '(' + count + ')' : '';
    });
  }

  function renderCartDrawer(cart) {
    var container = document.getElementById('cart-drawer-body');
    if (!container) return;

    updateBagCounts(cart.item_count || 0);

    var threshold = cfg.freeShippingThreshold || 600000;
    var subtotal = cart.total_price || 0;
    var remaining = Math.max(0, threshold - subtotal);
    var pct = Math.min(100, Math.round((subtotal / threshold) * 100));

    if (!cart.items || cart.items.length === 0) {
      container.innerHTML =
        '<div class="bag-empty">' +
        '<p class="bag-empty-lead">' + escapeHtml(cfg.strings.emptyTitle || "Your bag is empty for now. Who's on your mind today?") + '</p>' +
        '<p class="muted">' + escapeHtml(cfg.strings.emptyBody || '') + '</p>' +
        '<a class="solid" href="/collections/all">' + escapeHtml(cfg.strings.emptyCta || 'Show me ready-made sets') + '</a>' +
        '<a class="outline-btn" href="/pages/build-a-basket">' + escapeHtml(cfg.strings.emptyBuilderCta || 'Make their day') + '</a>' +
        '</div>';
      return;
    }

    var meterHtml =
      '<div class="shipping-meter bag-meter">' +
      '<span>' +
      (remaining === 0
        ? escapeHtml(cfg.strings.freeUnlocked || 'Free delivery across Pakistan unlocked')
        : 'Add ' + formatMoney(remaining) + ' more for free delivery across Pakistan') +
      '</span>' +
      '<div class="meter-track"><div class="meter-fill" style="width:' + pct + '%"></div></div>' +
      '</div>';

    var linesHtml = cart.items
      .map(function (item, idx) {
        var propsHtml = '';
        if (item.properties) {
          Object.keys(item.properties).forEach(function (key) {
            if (key.charAt(0) === '_' || !item.properties[key]) return;
            propsHtml += '<p class="line-note">' + escapeHtml(key) + ': ' + escapeHtml(item.properties[key]) + '</p>';
          });
        }
        var imgSrc = item.image ? item.image : '';
        return (
          '<div class="line">' +
          (imgSrc
            ? '<img class="flat-photo" src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(item.title) + '" />'
            : '<div class="flat-photo"></div>') +
          '<div>' +
          '<strong>' + escapeHtml(item.product_title) + '</strong>' +
          (item.variant_title && item.variant_title !== 'Default Title'
            ? '<p class="muted">' + escapeHtml(item.variant_title) + '</p>'
            : '') +
          propsHtml +
          '<div class="stepper">' +
          '<button type="button" data-cart-qty="' + (idx + 1) + '" data-qty="' + (item.quantity - 1) + '" aria-label="Decrease">−</button>' +
          '<span class="tabular">' + item.quantity + '</span>' +
          '<button type="button" data-cart-qty="' + (idx + 1) + '" data-qty="' + (item.quantity + 1) + '" aria-label="Increase">+</button>' +
          '</div>' +
          '</div>' +
          '<div>' +
          '<span class="tabular">' + formatMoney(item.final_line_price) + '</span>' +
          '<button type="button" class="underline" data-cart-qty="' + (idx + 1) + '" data-qty="0">' + escapeHtml(cfg.strings.remove || 'Remove') + '</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    var hideChecked = cart.attributes && cart.attributes['Hide prices'] === 'Yes' ? 'checked' : '';

    container.innerHTML =
      meterHtml +
      '<div class="bag-lines">' + linesHtml + '</div>' +
      '<label class="note-toggle" style="margin-bottom:14px">' +
      '<input type="checkbox" data-cart-hide-prices ' + hideChecked + ' />' +
      "<span>It's a surprise — don't show prices inside</span>" +
      '</label>' +
      '<div class="subtotal">' +
      '<div class="row"><span>Subtotal</span><span class="tabular">' + formatMoney(subtotal) + '</span></div>' +
      '<a class="solid" href="/checkout">Continue to checkout</a>' +
      '<a class="underline" href="' + escapeHtml(routes.cart) + '">View full bag</a>' +
      '</div>';
  }

  function refreshCartDrawer() {
    fetch(routes.cart + '.js', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(renderCartDrawer)
      .catch(function () {});
  }

  document.addEventListener('click', function (e) {
    var qtyBtn = e.target.closest('[data-cart-qty]');
    if (!qtyBtn) return;
    var line = parseInt(qtyBtn.getAttribute('data-cart-qty'), 10);
    var quantity = parseInt(qtyBtn.getAttribute('data-qty'), 10);
    fetch(routes.cartChange + '.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ line: line, quantity: Math.max(0, quantity) })
    })
      .then(function (r) { return r.json(); })
      .then(renderCartDrawer)
      .catch(function () {});
  });

  document.addEventListener('change', function (e) {
    if (!e.target.matches('[data-cart-hide-prices]')) return;
    fetch(routes.cartUpdate + '.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attributes: { 'Hide prices': e.target.checked ? 'Yes' : 'No' }
      })
    }).catch(function () {});
  });

  /* ----------------------------------------------------------------------
     Product Page: Gallery, Optional Basket, Ribbon, Live Handwritten Card, Ajax Add
     ---------------------------------------------------------------------- */
  document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
    var slides = gallery.querySelectorAll('.slide');
    var counter = gallery.querySelector('[data-gallery-counter]');
    var idx = 0;

    function show(next) {
      idx = (next + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.hidden = i !== idx;
      });
      if (counter) counter.textContent = (idx + 1) + ' / ' + slides.length;
    }

    gallery.addEventListener('click', function (e) {
      if (e.target.closest('[data-gallery-prev]')) show(idx - 1);
      if (e.target.closest('[data-gallery-next]')) show(idx + 1);
    });
  });

  document.querySelectorAll('[data-product-form]').forEach(function (form) {
    var priceDisplay = form.closest('.product') && form.closest('.product').querySelector('[data-product-price]');
    var variantInput = form.querySelector('[name="id"]');
    var basketProp = form.querySelector('[name="properties[Basket Type]"]');
    var ribbonProp = form.querySelector('[name="properties[Ribbon]"]');
    var noteToggle = form.querySelector('[data-note-toggle]');
    var noteFields = form.querySelector('[data-note-fields]');

    // Variant buttons
    form.querySelectorAll('[data-variant-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        form.querySelectorAll('[data-variant-btn]').forEach(function (b) {
          b.setAttribute('aria-pressed', 'false');
        });
        btn.setAttribute('aria-pressed', 'true');
        if (variantInput) variantInput.value = btn.getAttribute('data-variant-id');
        if (priceDisplay && btn.getAttribute('data-variant-price')) {
          priceDisplay.textContent = btn.getAttribute('data-variant-price');
        }
      });
    });

    // Optional basket buttons
    form.querySelectorAll('[data-pdp-basket]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        form.querySelectorAll('[data-pdp-basket]').forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        if (basketProp) basketProp.value = btn.getAttribute('data-pdp-basket');
      });
    });

    // Ribbon buttons
    form.querySelectorAll('[data-pdp-ribbon]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        form.querySelectorAll('[data-pdp-ribbon]').forEach(function (b) {
          b.setAttribute('aria-pressed', 'false');
        });
        btn.setAttribute('aria-pressed', 'true');
        if (ribbonProp) ribbonProp.value = btn.getAttribute('data-pdp-ribbon');
      });
    });

    // Handwritten note toggle & live Caveat preview
    if (noteToggle && noteFields) {
      noteToggle.addEventListener('change', function () {
        noteFields.hidden = !noteToggle.checked;
      });
    }

    ['to', 'msg', 'from'].forEach(function (part) {
      var input = form.querySelector('[data-card-input="' + part + '"]');
      var preview = form.querySelector('[data-card-preview="' + part + '"]');
      if (!input || !preview) return;
      input.addEventListener('input', function () {
        var val = input.value.trim();
        if (part === 'to') preview.textContent = val ? 'Dear ' + val + ',' : 'Dear someone special,';
        if (part === 'msg') preview.textContent = val || 'Wrapped in warmth, folded for keeping.';
        if (part === 'from') preview.textContent = val ? '— ' + val : '— Your name';
      });
    });

    // Ajax add to bag
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      if (btn) btn.disabled = true;

      var formData = new FormData(form);
      if (noteToggle && !noteToggle.checked) {
        formData.delete("properties[Who it's for]");
        formData.delete('properties[From]');
        formData.delete('properties[Handwritten Note]');
      }

      fetch(routes.cartAdd + '.js', {
        method: 'POST',
        body: formData
      })
        .then(function (r) {
          if (!r.ok) throw new Error('Could not add item');
          return r.json();
        })
        .then(function () {
          refreshCartDrawer();
          openDialog('cart-drawer');
        })
        .catch(function () {
          form.submit();
        })
        .finally(function () {
          if (btn) btn.disabled = false;
        });
    });
  });

  /* ----------------------------------------------------------------------
     4-Step Custom Basket Builder
     ---------------------------------------------------------------------- */
  var builderRoot = document.querySelector('[data-basket-builder]');
  if (builderRoot) {
    initBasketBuilder(builderRoot);
  }

  function initBasketBuilder(root) {
    var dataEl = root.querySelector('[data-builder-json]');
    var payload = { baskets: [], items: [] };
    try {
      payload = JSON.parse(dataEl.textContent || '{}');
    } catch (e) {}

    var state = {
      step: 1,
      basketIndex: 0,
      qtyById: {},
      category: 'All',
      search: '',
      onlySelected: false,
      ribbon: 'Crimson satin & tulle',
      to: '',
      from: '',
      note: '',
      date: ''
    };

    var stepLabels = [
      'Continue to pick your items',
      'Continue to wrap & note',
      'Continue to review',
      'Add it with love'
    ];

    function selectedList() {
      return (payload.items || [])
        .filter(function (it) { return (state.qtyById[it.id] || 0) > 0; })
        .map(function (it) {
          return { item: it, qty: state.qtyById[it.id] };
        });
    }

    function totalItemsCount() {
      return selectedList().reduce(function (s, r) { return s + r.qty; }, 0);
    }

    function currentBasket() {
      return (payload.baskets || [])[state.basketIndex] || { name: 'No basket (wrapping only)', price: 0, variantId: null };
    }

    function totalCents() {
      var basketPrice = currentBasket().price || 0;
      var itemsPrice = selectedList().reduce(function (s, r) {
        return s + (r.item.price || 0) * r.qty;
      }, 0);
      return basketPrice + itemsPrice;
    }

    function setStep(next) {
      state.step = Math.max(1, Math.min(4, next));
      render();
      var anchor = root.querySelector('.stepper-anchor');
      if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function adjustQty(id, delta) {
      var next = Math.max(0, (state.qtyById[id] || 0) + delta);
      if (next === 0) delete state.qtyById[id];
      else state.qtyById[id] = next;
      render();
    }

    function render() {
      var basket = currentBasket();
      var picked = selectedList();
      var count = totalItemsCount();
      var cents = totalCents();

      // Update stepper states
      root.querySelectorAll('[data-step-btn]').forEach(function (btn) {
        var stepNum = parseInt(btn.getAttribute('data-step-btn'), 10);
        var li = btn.closest('.progress-step');
        li.classList.toggle('current', stepNum === state.step);
        li.classList.toggle('done', stepNum < state.step);
        btn.setAttribute('aria-current', stepNum === state.step ? 'step' : 'false');
      });

      var sum1 = root.querySelector('[data-step-summary="1"]');
      var sum2 = root.querySelector('[data-step-summary="2"]');
      var sum3 = root.querySelector('[data-step-summary="3"]');
      var sum4 = root.querySelector('[data-step-summary="4"]');
      if (sum1) sum1.textContent = basket.name;
      if (sum2) sum2.textContent = count > 0 ? count + (count === 1 ? ' item' : ' items') : 'None yet';
      if (sum3) sum3.textContent = state.note.trim() ? 'Note added' : state.ribbon.split(' ')[0];
      if (sum4) sum4.textContent = formatMoney(cents);

      // Show active step panel
      root.querySelectorAll('[data-step-panel]').forEach(function (panel) {
        panel.hidden = parseInt(panel.getAttribute('data-step-panel'), 10) !== state.step;
      });

      // Highlight selected basket card
      root.querySelectorAll('[data-basket-index]').forEach(function (card) {
        var idx = parseInt(card.getAttribute('data-basket-index'), 10);
        card.classList.toggle('active', idx === state.basketIndex);
        card.setAttribute('aria-pressed', idx === state.basketIndex ? 'true' : 'false');
      });

      // Render Step 2 item list
      var goodsContainer = root.querySelector('[data-builder-goods]');
      if (goodsContainer) {
        var q = state.search.trim().toLowerCase();
        var filtered = (payload.items || []).filter(function (it) {
          if (state.onlySelected && !(state.qtyById[it.id] > 0)) return false;
          if (state.category !== 'All' && it.category !== state.category) return false;
          if (q && (it.title + ' ' + it.category + ' ' + it.subtitle).toLowerCase().indexOf(q) === -1) return false;
          return true;
        });

        if (filtered.length === 0) {
          goodsContainer.innerHTML = '<div class="empty-filter"><p>Nothing matches that filter. Try switching back to All.</p></div>';
        } else {
          goodsContainer.innerHTML = filtered
            .map(function (it) {
              var qty = state.qtyById[it.id] || 0;
              return (
                '<div class="good-row' + (qty > 0 ? ' selected' : '') + '">' +
                '<div class="good-info">' +
                '<strong>' + escapeHtml(it.title) + '</strong>' +
                '<p class="muted">' + escapeHtml(it.category) + (it.subtitle ? ' · ' + escapeHtml(it.subtitle) : '') + '</p>' +
                '</div>' +
                '<div class="good-controls">' +
                '<span class="tabular good-price">' + formatMoney(it.price) + '</span>' +
                (qty === 0
                  ? '<button type="button" class="good-add" data-good-add="' + escapeHtml(it.id) + '">Add +</button>'
                  : '<div class="stepper compact">' +
                    '<button type="button" data-good-dec="' + escapeHtml(it.id) + '" aria-label="Decrease">−</button>' +
                    '<span class="tabular">' + qty + '</span>' +
                    '<button type="button" data-good-inc="' + escapeHtml(it.id) + '" aria-label="Increase">+</button>' +
                    '</div>') +
                '</div>' +
                '</div>'
              );
            })
            .join('');
        }
      }

      // Update Step 2 count indicator
      var capText = root.querySelector('[data-builder-count]');
      if (capText) capText.textContent = count + (count === 1 ? ' item picked' : ' items picked');

      // Update Step 4 review cards
      var revBasket = root.querySelector('[data-review-basket]');
      var revItems = root.querySelector('[data-review-items]');
      var revWrap = root.querySelector('[data-review-wrap]');
      if (revBasket) revBasket.textContent = basket.name + ' (' + (basket.price > 0 ? formatMoney(basket.price) : 'Free') + ')';
      if (revItems) {
        revItems.innerHTML = picked.length
          ? picked
              .map(function (r) {
                return '<div class="summary-line"><span>' + escapeHtml(r.item.title) + ' × ' + r.qty + '</span><span class="tabular">' + formatMoney(r.item.price * r.qty) + '</span></div>';
              })
              .join('')
          : '<p class="muted">Your basket is waiting for its first little joy.</p>';
      }
      if (revWrap) {
        revWrap.textContent =
          'Ribbon: ' + state.ribbon +
          (state.to ? ' · For: ' + state.to : '') +
          (state.note ? ' · Note: "' + state.note + '"' : ' · Blank folded card tucked inside');
      }

      // Update Sticky Summary Sidebar
      var sumTotal = root.querySelector('[data-summary-total]');
      var sumMeta = root.querySelector('[data-summary-meta]');
      var sumItems = root.querySelector('[data-summary-items]');
      var meterText = root.querySelector('[data-summary-meter-text]');
      var meterFill = root.querySelector('[data-summary-meter-fill]');
      var primaryBtn = root.querySelector('[data-summary-primary]');

      if (sumTotal) sumTotal.textContent = formatMoney(cents);
      if (sumMeta) sumMeta.textContent = basket.name + ' · ' + state.ribbon;
      if (sumItems) {
        var rows = [];
        if (basket.price > 0) {
          rows.push('<div class="summary-line"><span class="summary-item-name">' + escapeHtml(basket.name) + '</span><span class="tabular">' + formatMoney(basket.price) + '</span></div>');
        }
        picked.forEach(function (r) {
          rows.push(
            '<div class="summary-line">' +
            '<span class="summary-item-name">' + escapeHtml(r.item.title) + '</span>' +
            '<div class="summary-item-controls">' +
            '<button type="button" class="mini-step" data-good-dec="' + escapeHtml(r.item.id) + '" aria-label="Remove one">−</button>' +
            '<span class="tabular">' + r.qty + '</span>' +
            '<button type="button" class="mini-step" data-good-inc="' + escapeHtml(r.item.id) + '" aria-label="Add one">+</button>' +
            '<span class="tabular summary-item-price">' + formatMoney(r.item.price * r.qty) + '</span>' +
            '</div>' +
            '</div>'
          );
        });
        sumItems.innerHTML = rows.length
          ? rows.join('')
          : '<p class="muted summary-empty-hint">Your basket is waiting for its first little joy.</p>';
      }

      var threshold = cfg.freeShippingThreshold || 600000;
      var rem = Math.max(0, threshold - cents);
      if (meterText) {
        meterText.textContent = rem === 0
          ? 'Free delivery across Pakistan unlocked'
          : 'Add ' + formatMoney(rem) + ' more for free delivery across Pakistan';
      }
      if (meterFill) meterFill.style.width = Math.min(100, Math.round((cents / threshold) * 100)) + '%';

      if (primaryBtn) {
        primaryBtn.textContent = state.step === 4
          ? stepLabels[3] + ' · ' + formatMoney(cents)
          : stepLabels[state.step - 1] + ' →';
        primaryBtn.disabled = state.step === 4 && count === 0;
      }
    }

    // Event bindings inside builder
    root.addEventListener('click', function (e) {
      var stepBtn = e.target.closest('[data-step-btn]');
      if (stepBtn) {
        setStep(parseInt(stepBtn.getAttribute('data-step-btn'), 10));
        return;
      }

      var jumpBtn = e.target.closest('[data-go-step]');
      if (jumpBtn) {
        setStep(parseInt(jumpBtn.getAttribute('data-go-step'), 10));
        return;
      }

      var basketBtn = e.target.closest('[data-basket-index]');
      if (basketBtn) {
        state.basketIndex = parseInt(basketBtn.getAttribute('data-basket-index'), 10);
        render();
        return;
      }

      var catBtn = e.target.closest('[data-builder-cat]');
      if (catBtn) {
        state.category = catBtn.getAttribute('data-builder-cat');
        root.querySelectorAll('[data-builder-cat]').forEach(function (b) {
          b.classList.toggle('active', b === catBtn);
        });
        render();
        return;
      }

      var selToggle = e.target.closest('[data-only-selected]');
      if (selToggle) {
        state.onlySelected = !state.onlySelected;
        selToggle.classList.toggle('active', state.onlySelected);
        render();
        return;
      }

      var addBtn = e.target.closest('[data-good-add]');
      if (addBtn) {
        adjustQty(addBtn.getAttribute('data-good-add'), 1);
        return;
      }

      var incBtn = e.target.closest('[data-good-inc]');
      if (incBtn) {
        adjustQty(incBtn.getAttribute('data-good-inc'), 1);
        return;
      }

      var decBtn = e.target.closest('[data-good-dec]');
      if (decBtn) {
        adjustQty(decBtn.getAttribute('data-good-dec'), -1);
        return;
      }

      var ribBtn = e.target.closest('[data-builder-ribbon]');
      if (ribBtn) {
        state.ribbon = ribBtn.getAttribute('data-builder-ribbon');
        root.querySelectorAll('[data-builder-ribbon]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === ribBtn ? 'true' : 'false');
        });
        render();
        return;
      }

      var promptBtn = e.target.closest('[data-note-prompt]');
      if (promptBtn) {
        var txt = promptBtn.getAttribute('data-note-prompt');
        state.note = txt;
        var noteField = root.querySelector('[data-builder-input="note"]');
        if (noteField) noteField.value = txt;
        var previewMsg = root.querySelector('[data-builder-preview="msg"]');
        if (previewMsg) previewMsg.textContent = txt;
        render();
        return;
      }

      var primary = e.target.closest('[data-summary-primary]');
      if (primary) {
        if (state.step < 4) {
          setStep(state.step + 1);
          return;
        }
        submitBuilderToCart(primary);
      }
    });

    var searchInput = root.querySelector('[data-builder-search]');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.search = searchInput.value;
        render();
      });
    }

    ['to', 'from', 'note', 'date'].forEach(function (key) {
      var input = root.querySelector('[data-builder-input="' + key + '"]');
      if (!input) return;
      input.addEventListener('input', function () {
        state[key] = input.value;
        var prevTo = root.querySelector('[data-builder-preview="to"]');
        var prevMsg = root.querySelector('[data-builder-preview="msg"]');
        var prevFrom = root.querySelector('[data-builder-preview="from"]');
        if (key === 'to' && prevTo) prevTo.textContent = input.value.trim() ? 'Dear ' + input.value.trim() + ',' : 'Dear someone special,';
        if (key === 'note' && prevMsg) prevMsg.textContent = input.value.trim() || 'Wrapped in warmth, folded for keeping.';
        if (key === 'from' && prevFrom) prevFrom.textContent = input.value.trim() ? '— ' + input.value.trim() : '— Your name';
        render();
      });
    });

    function submitBuilderToCart(btn) {
      var picked = selectedList();
      if (picked.length === 0) return;

      var basket = currentBasket();
      var sharedProps = {
        'Custom Basket': 'Yes',
        'Basket Type': basket.name,
        Ribbon: state.ribbon
      };
      if (state.to.trim()) sharedProps["Who it's for"] = state.to.trim();
      if (state.from.trim()) sharedProps.From = state.from.trim();
      if (state.note.trim()) sharedProps['Handwritten Note'] = state.note.trim();
      if (state.date) sharedProps['Special Day'] = state.date;

      var cartItems = [];
      if (basket.variantId) {
        cartItems.push({ id: Number(basket.variantId), quantity: 1, properties: sharedProps });
      }
      picked.forEach(function (r, idx) {
        if (!r.item.variantId) return;
        cartItems.push({
          id: Number(r.item.variantId),
          quantity: r.qty,
          properties: idx === 0 && !basket.variantId ? sharedProps : { 'Packed inside': basket.name }
        });
      });

      if (cartItems.length === 0) {
        var msg = root.querySelector('[data-builder-status]');
        if (msg) {
          msg.hidden = false;
          msg.textContent = 'Assign a Shopify Collection in Theme Editor → Custom Basket Builder so live items can be added to your store bag.';
        }
        return;
      }

      btn.disabled = true;
      fetch(routes.cartAdd + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cartItems })
      })
        .then(function (r) {
          if (!r.ok) throw new Error('Cart error');
          return r.json();
        })
        .then(function () {
          refreshCartDrawer();
          openDialog('cart-drawer');
        })
        .catch(function () {
          var msg = root.querySelector('[data-builder-status]');
          if (msg) {
            msg.hidden = false;
            msg.textContent = 'We could not add one of those items — please check product availability in Shopify Admin.';
          }
        })
        .finally(function () {
          btn.disabled = false;
        });
    }

    render();
  }
})();
