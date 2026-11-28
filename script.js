const ICONS = { Food:"🍔", Travel:"🚌", Bills:"💡", Shopping:"🛍️", Salary:"💼", Other:"✨" };
const COLORS = ["#fbbf24","#38bdf8","#f472b6","#a78bfa","#4ade80","#94a3b8"];
const CATS = Object.keys(ICONS);
const $ = id => document.getElementById(id);
const rs = n => "₹" + n.toLocaleString("en-IN");
const today = new Date().toISOString().slice(0, 10);

let data = JSON.parse(localStorage.getItem("data")) || [];
let budget = Number(localStorage.getItem("budget")) || 0;
let editId = null;

CATS.forEach(c => {
  $("cat").innerHTML += `<option>${c}</option>`;
  $("fcat").innerHTML += `<option>${c}</option>`;
});
$("date").value = today;
$("budget").value = budget || "";

function show() {
  const q = $("search").value.toLowerCase(), m = $("fmonth").value, c = $("fcat").value;
  const list = data
    .filter(t => (!m || t.date.startsWith(m)) && (!c || t.cat == c) && (t.note + t.cat).toLowerCase().includes(q))
    .sort((a, b) => b.date.localeCompare(a.date));
  const sum = ty => list.filter(t => t.type == ty).reduce((s, t) => s + t.amount, 0);

  $("inc").textContent = rs(sum("income"));
  $("exp").textContent = rs(sum("expense"));
  $("bal").textContent = rs(sum("income") - sum("expense"));

  const month = m || today.slice(0, 7);
  const spent = data.filter(t => t.type == "expense" && t.date.startsWith(month))
    .reduce((s, t) => s + t.amount, 0);
  $("bar").style.width = (budget ? Math.min(100, spent / budget * 100) : 0) + "%";
  $("bar").className = budget && spent > budget ? "over" : "";
  $("bmsg").textContent = !budget ? "Budget set pannunga"
    : spent > budget ? "⚠️ Budget " + rs(spent - budget) + " thaandiduchu"
    : rs(spent) + " selavu, " + rs(budget - spent) + " meedhi";

  $("list").innerHTML = list.length ? list.map(t => `
    <li class="${t.type}">
      <span>${ICONS[t.cat]}</span>
      <div class="info"><b>${t.cat}</b><small>${t.date} ${t.note}</small></div>
      <span class="amt">${t.type == "income" ? "+" : "-"}${rs(t.amount)}</span>
      <button onclick="edit(${t.id})">✏️</button>
      <button onclick="del(${t.id})">🗑</button>
    </li>`).join("") : '<li class="empty">Transactions illa</li>';

  const by = {};
  list.filter(t => t.type == "expense").forEach(t => by[t.cat] = (by[t.cat] || 0) + t.amount);
  const total = sum("expense"), parts = []; let at = 0;
  $("legend").innerHTML = Object.keys(by).map(k => {
    const col = COLORS[CATS.indexOf(k)], end = at + by[k] / total * 100;
    parts.push(`${col} ${at}% ${end}%`); at = end;
    return `<li><span style="color:${col}">●</span> ${k}: ${rs(by[k])}</li>`;
  }).join("") || "<li>Expense illa</li>";
  $("pie").style.background = parts.length ? `conic-gradient(${parts.join(",")})` : "";
}

function save() {
  localStorage.setItem("data", JSON.stringify(data));
  show();
}

function del(id) {
  if (confirm("Delete pannanuma?")) {
    data = data.filter(t => t.id != id);
    save();
  }
}

function edit(id) {
  const t = data.find(x => x.id == id);
  editId = id;
  $("type").value = t.type;
  $("amount").value = t.amount;
  $("cat").value = t.cat;
  $("date").value = t.date;
  $("note").value = t.note;
  $("ftitle").textContent = "✏️ Edit Transaction";
  $("save").textContent = "Update";
  window.scrollTo(0, 0);
}

$("form").onsubmit = e => {
  e.preventDefault();
  const t = { id: editId || Date.now(), type: $("type").value, amount: Number($("amount").value),
    cat: $("cat").value, date: $("date").value, note: $("note").value };
  data = editId ? data.map(x => x.id == editId ? t : x) : [...data, t];
  editId = null;
  e.target.reset();
  $("date").value = today;
  $("ftitle").textContent = "➕ Add Transaction";
  $("save").textContent = "Add";
  save();
};

$("setBudget").onclick = () => {
  budget = Number($("budget").value) || 0;
  localStorage.setItem("budget", budget);
  show();
};

$("csv").onclick = () => {
  const rows = ["Date,Type,Category,Amount,Note"]
    .concat(data.map(t => [t.date, t.type, t.cat, t.amount, t.note].join(",")));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
  a.download = "spendwise.csv";
  a.click();
};

$("theme").onclick = () => {
  $("theme").textContent = document.body.classList.toggle("dark") ? "☀️" : "🌙";
};

["search", "fmonth", "fcat"].forEach(id => $(id).oninput = show);

/* ---------- Price Guide ---------- */
const PRICES = {
  "🍔 Food": { cat: "Food", items: [
    ["Idli (2 pcs)", 30], ["Dosa", 60], ["Veg Meals", 120],
    ["Chicken Biryani", 180], ["Parotta + Salna", 70], ["Pizza", 250],
    ["Burger", 120], ["Tea", 15], ["Coffee", 25], ["Fruit Juice", 50]
  ]},
  "🚌 Travel": { cat: "Travel", items: [
    ["Chennai to Bangalore - Bus", 700], ["Chennai to Madurai - Bus", 800],
    ["Chennai to Coimbatore - Train", 450], ["Chennai to Hyderabad - Train", 800],
    ["Chennai to Bangalore - Flight", 3500], ["Chennai to Mumbai - Flight", 5000],
    ["Chennai to Delhi - Flight", 6000], ["Airport Cab (one way)", 700],
    ["Airport Parking (per day)", 300], ["Auto (5 km)", 100],
    ["City Bus", 20], ["Metro", 40]
  ]},
  "🛍️ Shopping": { cat: "Shopping", items: [
    ["T-Shirt", 500], ["Shirt", 800], ["Jeans", 1200], ["Saree", 1500],
    ["Kurti", 700], ["Shoes", 1800], ["Watch", 2000], ["Earphones", 1000]
  ]},
  "💼 Salary": { cat: "Salary", items: [
    ["Fresher Software Engineer (month)", 25000], ["Java Developer 2 yrs (month)", 40000],
    ["Teacher (month)", 30000], ["Shop Staff (month)", 15000],
    ["Driver (month)", 18000], ["Intern Stipend (month)", 10000]
  ]},
  "🏨 Hotels": { cat: "Other", items: [
    ["Budget Lodge (per night)", 800], ["3-Star Hotel (per night)", 2500],
    ["5-Star Hotel (per night)", 9000], ["Hotel Meals (per person)", 300],
    ["Restaurant Dinner (2 people)", 800]
  ]}
};

Object.keys(PRICES).forEach(k => {
  const b = document.createElement("button");
  b.textContent = k;
  b.onclick = () => showPrices(k);
  $("tabs").appendChild(b);
});

function showPrices(k) {
  $("prices").innerHTML = PRICES[k].items.map((it, i) =>
    `<li><span>${it[0]}</span><b>${rs(it[1])}</b>
     <button onclick="useItem('${k}', ${i})">+</button></li>`
  ).join("");
}

function useItem(k, i) {
  const g = PRICES[k], it = g.items[i];
  $("type").value = g.cat == "Salary" ? "income" : "expense";
  $("amount").value = it[1];
  $("cat").value = g.cat;
  $("note").value = it[0];
  window.scrollTo(0, 0);
}

showPrices("🍔 Food");
show();