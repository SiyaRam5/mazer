const DATA_URL = "assets/static/data/data.json"

async function loadData() {
  const res = await fetch(DATA_URL)
  if (!res.ok) throw new Error(`Failed to load data (HTTP ${res.status})`)
  return res.json()
}

function renderStats(stats) {
  stats.forEach((s) => {
    const el = document.getElementById(`stat-${s.id}`)
    if (el) el.textContent = s.value.toLocaleString("en-US")
  })
}

function renderProfileVisits({ categories, series }) {
  new ApexCharts(document.querySelector("#chart-profile-visit"), {
    annotations: { position: "back" },
    dataLabels: { enabled: false },
    chart: { type: "bar", height: 300 },
    fill: { opacity: 1 },
    series,
    colors: ["#435ebe"],
    xaxis: { categories },
  }).render()
}

function renderVisitors({ labels, series }) {
  new ApexCharts(document.getElementById("chart-visitors-profile"), {
    series,
    labels,
    colors: ["#435ebe", "#55c6e8"],
    chart: { type: "donut", width: "100%", height: "350px" },
    legend: { position: "bottom" },
    plotOptions: { pie: { donut: { size: "30%" } } },
  }).render()
}

const REGION_COLORS = {
  europe: "#5350e9",
  america: "#008b75",
  india: "#ffc434",
  indonesia: "#dc3545",
}

function renderRegions(regions, categories) {
  Object.entries(regions).forEach(([key, region]) => {
    const totalEl = document.getElementById(`total-${key}`)
    if (totalEl) totalEl.textContent = region.total.toLocaleString("en-US")

    new ApexCharts(document.querySelector(`#chart-${key}`), {
      series: [{ name: key, data: region.series }],
      chart: { height: 80, type: "area", toolbar: { show: false } },
      colors: [REGION_COLORS[key]],
      stroke: { width: 2 },
      grid: { show: false },
      dataLabels: { enabled: false },
      xaxis: {
        type: "category",
        categories,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { show: false },
      },
      yaxis: { labels: { show: false } },
    }).render()
  })
}

function showError(message) {
  const heading = document.querySelector(".page-heading")
  if (!heading) return
  const alert = document.createElement("div")
  alert.className = "alert alert-danger mt-3"
  alert.textContent = message
  heading.appendChild(alert)
}

async function initDashboard() {
  try {
    const data = await loadData()
    renderStats(data.stats)
    renderProfileVisits(data.profileVisits)
    renderVisitors(data.visitors)
    renderRegions(data.regions, data.profileVisits.categories)
  } catch (err) {
    console.error(err)
    showError("Could not load dashboard data. Please try again later.")
  }
}

initDashboard()