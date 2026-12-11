const ORDERS_URL = "assets/static/data/data.json"
const PAGE_SIZE = 5
const STATUS_BADGES = { Paid: "bg-success", Pending: "bg-warning", Cancelled: "bg-danger" }

const state = { orders: [], query: "", sortKey: "date", sortDir: "desc", page: 1 }

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function formatMoney(value) {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" })
}

function getVisibleOrders() {
  const q = state.query.trim().toLowerCase()
  const rows = q
    ? state.orders.filter((o) =>
        Object.values(o).some((v) => String(v).toLowerCase().includes(q))
      )
    : [...state.orders]

  const dir = state.sortDir === "asc" ? 1 : -1
  rows.sort((a, b) => {
    const x = a[state.sortKey]
    const y = b[state.sortKey]
    if (typeof x === "number" && typeof y === "number") return (x - y) * dir
    return String(x).localeCompare(String(y), undefined, { numeric: true }) * dir
  })
  return rows
}

function renderRows(rows) {
  const body = document.getElementById("orders-body")
  body.replaceChildren()

  if (!rows.length) {
    const tr = el("tr")
    const td = el("td", "text-center text-muted", "No orders found.")
    td.colSpan = 5
    tr.appendChild(td)
    body.appendChild(tr)
    return
  }

  rows.forEach((o) => {
    const tr = el("tr")
    tr.appendChild(el("td", "font-bold", o.id))
    tr.appendChild(el("td", "", o.customer))
    tr.appendChild(el("td", "", o.date))
    tr.appendChild(el("td", "", formatMoney(o.amount)))
    const statusCell = el("td")
    statusCell.appendChild(
      el("span", `badge ${STATUS_BADGES[o.status] || "bg-secondary"}`, o.status)
    )
    tr.appendChild(statusCell)
    body.appendChild(tr)
  })
}

function renderHeaders() {
  document.querySelectorAll("#orders-table th[data-sort]").forEach((th) => {
    const active = th.dataset.sort === state.sortKey
    const arrow = active ? (state.sortDir === "asc" ? " ▲" : " ▼") : ""
    th.textContent = th.dataset.label + arrow
    th.setAttribute(
      "aria-sort",
      active ? (state.sortDir === "asc" ? "ascending" : "descending") : "none"
    )
  })
}

function pageItem(label, page, { disabled = false, active = false } = {}) {
  const li = el("li", `page-item${disabled ? " disabled" : ""}${active ? " active" : ""}`)
  const btn = el("button", "page-link", label)
  btn.type = "button"
  btn.disabled = disabled
  btn.addEventListener("click", () => {
    state.page = page
    render()
  })
  li.appendChild(btn)
  return li
}

function renderPagination(totalPages) {
  const ul = document.getElementById("orders-pagination")
  ul.replaceChildren()
  ul.appendChild(pageItem("Prev", state.page - 1, { disabled: state.page === 1 }))
  for (let p = 1; p <= totalPages; p++) {
    ul.appendChild(pageItem(String(p), p, { active: p === state.page }))
  }
  ul.appendChild(pageItem("Next", state.page + 1, { disabled: state.page === totalPages }))
}

function render() {
  const all = getVisibleOrders()
  const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE))
  state.page = Math.min(state.page, totalPages)

  const start = (state.page - 1) * PAGE_SIZE
  const rows = all.slice(start, start + PAGE_SIZE)

  renderRows(rows)
  renderHeaders()
  renderPagination(totalPages)

  document.getElementById("orders-info").textContent = all.length
    ? `Showing ${start + 1}-${start + rows.length} of ${all.length}`
    : "0 results"
}

function exportCsv() {
  const rows = getVisibleOrders()
  const columns = ["id", "customer", "date", "amount", "status"]
  const quote = (v) => `"${String(v).replace(/"/g, '""')}"`
  const csv = [
    columns.join(","),
    ...rows.map((o) => columns.map((k) => quote(o[k])).join(",")),
  ].join("\n")

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = "orders.csv"
  link.click()
  URL.revokeObjectURL(url)
}

async function initOrders() {
  const body = document.getElementById("orders-body")
  if (!body) return

  document.querySelectorAll("#orders-table th[data-sort]").forEach((th) => {
    th.dataset.label = th.textContent
    th.addEventListener("click", () => {
      const key = th.dataset.sort
      if (state.sortKey === key) {
        state.sortDir = state.sortDir === "asc" ? "desc" : "asc"
      } else {
        state.sortKey = key
        state.sortDir = "asc"
      }
      state.page = 1
      render()
    })
  })

  document.getElementById("orders-search").addEventListener("input", (e) => {
    state.query = e.target.value
    state.page = 1
    render()
  })
  document.getElementById("orders-export").addEventListener("click", exportCsv)

  try {
    const res = await fetch(ORDERS_URL)
    if (!res.ok) throw new Error(`Failed to load orders (HTTP ${res.status})`)
    const data = await res.json()
    state.orders = data.orders
    render()
  } catch (err) {
    console.error(err)
    body.replaceChildren()
    const tr = el("tr")
    const td = el("td", "text-center text-danger", "Could not load orders. Please try again later.")
    td.colSpan = 5
    tr.appendChild(td)
    body.appendChild(tr)
  }
}

initOrders()