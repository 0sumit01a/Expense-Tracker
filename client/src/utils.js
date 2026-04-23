export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value || 0);
}

export function formatCompact(value) {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value || 0);
}

export function exportTransactionsToExcel(transactions) {
  if (!transactions.length) return;

  const rows = transactions
    .slice()
    .sort((left, right) => new Date(left.date) - new Date(right.date))
    .map(
      (item) => `
        <tr>
          <td>${item.date?.slice(0, 10) || ""}</td>
          <td>${escapeHtml(item.title)}</td>
          <td>${item.type}</td>
          <td>${item.category}</td>
          <td>${Number(item.amount).toFixed(2)}</td>
        </tr>
      `
    )
    .join("");

  const workbook = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"></head>
      <body>
        <table>
          <tr><th>Date</th><th>Title</th><th>Type</th><th>Category</th><th>Amount</th></tr>
          ${rows}
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([workbook], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `expense-tracker-${new Date().toISOString().slice(0, 10)}.xls`;
  link.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(value = "") {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
