const message = document.getElementById('message');
const inventoryTableBody = document.querySelector('#inventoryTable tbody');
const refreshBtn = document.getElementById('refreshBtn');

async function fetchInventory() {
  message.textContent = 'Loading inventory...';
  inventoryTableBody.innerHTML = '';

  try {
    const response = await fetch('/inventory');
    if (!response.ok) {
      throw new Error(`Failed to load inventory (${response.status})`);
    }

    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      message.textContent = 'No inventory records found.';
      return;
    }

    message.textContent = `Loaded ${data.length} inventory records.`;

    data.forEach(item => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${item.id ?? ''}</td>
        <td>${item.product_name ?? ''}</td>
        <td>${item.category ?? ''}</td>
        <td>${item.quantity ?? ''}</td>
        <td>$${item.price?.toFixed(2) ?? ''}</td>
        <td>${item.supplier ?? ''}</td>
        <td>
          <button class="action-btn edit" data-id="${item.id}" disabled>Edit</button>
          <button class="action-btn delete" data-id="${item.id}">Delete</button>
        </td>
      `;

      const deleteBtn = row.querySelector('.action-btn.delete');
      deleteBtn.addEventListener('click', () => deleteInventoryItem(item.id));

      inventoryTableBody.appendChild(row);
    });
  } catch (err) {
    message.textContent = `Error: ${err.message}`;
    inventoryTableBody.innerHTML = '';
  }
}

async function deleteInventoryItem(itemId) {
  if (!confirm(`Delete inventory item #${itemId}?`)) {
    return;
  }

  try {
    const response = await fetch(`/inventory/${itemId}`, { method: 'DELETE' });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Delete failed (${response.status}): ${errText}`);
    }

    message.textContent = `Deleted item ${itemId}. Refreshing...`;
    await fetchInventory();
  } catch (err) {
    message.textContent = `Error deleting item ${itemId}: ${err.message}`;
  }
}

refreshBtn.addEventListener('click', fetchInventory);

window.addEventListener('DOMContentLoaded', () => {
  fetchInventory();
});
