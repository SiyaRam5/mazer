const USERS_URL = "assets/static/data/data.json"
const ROLE_BADGES = { Admin: "bg-primary", Manager: "bg-info", Editor: "bg-success", Viewer: "bg-secondary" }

function node(tag, className, text) {
  const n = document.createElement(tag)
  if (className) n.className = className
  if (text !== undefined) n.textContent = text
  return n
}

function messageRow(text, className) {
  const tr = node("tr")
  const td = node("td", className, text)
  td.colSpan = 3
  tr.appendChild(td)
  return tr
}

function renderUsers(users) {
  const body = document.getElementById("users-body")
  body.replaceChildren()

  users.forEach((u) => {
    const tr = node("tr")

    const nameCell = node("td", "col-4")
    const wrap = node("div", "d-flex align-items-center")
    const avatar = node("div", "avatar avatar-md")
    const img = node("img")
    img.src = `assets/static/images/faces/${((u.id - 1) % 8) + 1}.jpg`
    img.alt = u.name
    avatar.appendChild(img)
    wrap.appendChild(avatar)
    wrap.appendChild(node("p", "font-bold ms-3 mb-0", u.name))
    nameCell.appendChild(wrap)

    const roleCell = node("td")
    roleCell.appendChild(node("span", `badge ${ROLE_BADGES[u.role] || "bg-secondary"}`, u.role))

    tr.appendChild(nameCell)
    tr.appendChild(node("td", "", u.email))
    tr.appendChild(roleCell)
    body.appendChild(tr)
  })
}

async function initUsers() {
  const body = document.getElementById("users-body")
  if (!body) return
  try {
    const res = await fetch(USERS_URL)
    if (!res.ok) throw new Error(`Failed to load users (HTTP ${res.status})`)
    const data = await res.json()
    renderUsers(data.users)
  } catch (err) {
    console.error(err)
    body.replaceChildren(messageRow("Could not load users.", "text-center text-danger"))
  }
}

initUsers()