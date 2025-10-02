document.addEventListener('DOMContentLoaded', () => {
  const cart = document.getElementById('cart');
  const itemsContainer = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');

  // Détecte la devise via data-currency ou fallback
  const currency = (cart && cart.dataset.currency) ? cart.dataset.currency : 'EUR';
  const nf = new Intl.NumberFormat(navigator.language || 'fr-FR', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 2
  });

  // Formatage affichage prix (utilise Intl si possible)
  const formatPrice = (num) => {
    try { return nf.format(Number(num)); }
    catch (e) { return Number(num).toFixed(2) + ' ' + currency; }
  };

  // Récupère le prix unitaire à partir de data-price (ou <.unit-price>)
  function getUnitPrice(itemEl) {
    if (!itemEl) return 0;
    const dp = itemEl.dataset.price;
    if (dp !== undefined) return parseFloat(dp) || 0;
    const unitSpan = itemEl.querySelector('.unit-price');
    if (unitSpan) return parseFloat(unitSpan.textContent) || 0;
    return 0;
  }

  // Met à jour le total d'une ligne item (qty * unit)
  function updateItemTotal(itemEl) {
    const qtyInput = itemEl.querySelector('.item-qty');
    const qty = Math.max(0, parseInt(qtyInput.value || '0', 10));
    const unit = getUnitPrice(itemEl);
    const lineTotal = qty * unit;
    const itemTotalEl = itemEl.querySelector('.item-total');
    if (itemTotalEl) itemTotalEl.textContent = formatPrice(lineTotal);
    // Optionnel : mettre à jour un attribut pour tests
    itemEl.dataset.lineTotal = lineTotal.toFixed(2);
    updateCartTotal();
  }

  // Recalcule et affiche le total du panier
  function updateCartTotal() {
    const items = itemsContainer.querySelectorAll('.cart-item');
    let total = 0;
    items.forEach(it => {
      // si l'élément a été complètement supprimé, il n'apparaît pas ici
      const line = parseFloat(it.dataset.lineTotal || 0);
      total += isNaN(line) ? 0 : line;
    });
    cartTotalEl.textContent = formatPrice(total);
  }

  // Gère les clics via délégation (augmentation, diminution, suppression, like)
  itemsContainer.addEventListener('click', (e) => {
    const target = e.target;
    const item = target.closest('.cart-item');
    if (!item) return;

    // Augmenter quantité
    if (target.matches('.btn-increase')) {
      const qtyInput = item.querySelector('.item-qty');
      qtyInput.value = (parseInt(qtyInput.value || '0', 10) + 1);
      updateItemTotal(item);
      return;
    }

    // Diminuer quantité
    if (target.matches('.btn-decrease')) {
      const qtyInput = item.querySelector('.item-qty');
      const newVal = Math.max(1, parseInt(qtyInput.value || '1', 10) - 1);
      qtyInput.value = newVal;
      updateItemTotal(item);
      return;
    }

    // Supprimer article
    if (target.matches('.btn-remove')) {
      // animation possible ici avant suppression
      item.remove();
      updateCartTotal();
      return;
    }

    // Bouton like (cœur)
    if (target.matches('.btn-like')) {
      const pressed = target.getAttribute('aria-pressed') === 'true';
      target.setAttribute('aria-pressed', String(!pressed));
      // Toggle visuel via classe .liked (utilise CSS pour changer couleur)
      target.classList.toggle('liked', !pressed);
      // si tu veux changer l'icône :
      target.textContent = !pressed ? '♥' : '♡';
      return;
    }
  });

  // Écoute changement direct sur l'input quantity (si l'utilisateur modifie manuellement)
  itemsContainer.addEventListener('input', (e) => {
    const target = e.target;
    if (target.matches('.item-qty')) {
      const item = target.closest('.cart-item');
      // Force un entier >= 1
      let v = parseInt(target.value || '1', 10);
      if (isNaN(v) || v < 1) v = 1;
      target.value = v;
      updateItemTotal(item);
    }
  });

  // Initialisation : calculer les totaux au chargement
  function initializeCart() {
    const items = itemsContainer.querySelectorAll('.cart-item');
    items.forEach(it => {
      // si input quantity absent, crée-le et met à 1
      let qty = it.querySelector('.item-qty');
      if (!qty) {
        qty = document.createElement('input');
        qty.type = 'number';
        qty.min = '1';
        qty.value = '1';
        qty.className = 'item-qty';
        const controls = it.querySelector('.item-controls') || it;
        controls.prepend(qty);
      }
      // si item-total absent, crée l'élément
      if (!it.querySelector('.item-total')) {
        const span = document.createElement('span');
        span.className = 'item-total';
        const priceBlock = it.querySelector('.item-price-block') || it;
        priceBlock.appendChild(span);
      }
      updateItemTotal(it);
    });
  }

  initializeCart();
});