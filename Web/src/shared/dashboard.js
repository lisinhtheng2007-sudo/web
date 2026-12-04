//Dashbord Chart

(function () {
  "use strict";

  // FALLBACK dates / order counts, used only when a bar has no data-date / data-orders.
  // Key = the day label under each bar. Best practice: put the data on the bars instead:
  //   <g data-date="5 Dec 2026" data-orders="3" data-revenue="21.50"> ... </g>
  var DAY_INFO = {
    Tue: { date: "24 Nov 2026", orders: 2 },
    Wed: { date: "25 Nov 2026", orders: 2 },
    Thu: { date: "26 Nov 2026", orders: 1 },
    Fri: { date: "27 Nov 2026", orders: 2 },
    Sat: { date: "28 Nov 2026", orders: 2 },
    Sun: { date: "29 Nov 2026", orders: 2 },
    Mon: { date: "30 Nov 2026", orders: 1 }
  };

  // chart geometry (from the SVG): baseline y=174 is $0, y=10 is $50, bar corner radius 4
  var BASE_Y = 174, TOP_Y = 10, MAX_VALUE = 50, RADIUS = 4;

  document.addEventListener("DOMContentLoaded", function () {
    var card = document.querySelector(".chart-card");
    if (!card) return;
    var button = card.querySelector(".card-head .text-button");
    var chart = card.querySelector(".bar-chart");
    var svg = chart && chart.querySelector("svg");
    if (!button || !chart || !svg) return;

    function lang() { return document.documentElement.lang === "km" ? "km" : "en"; }
    function setBi(el, en, km) {
      el.dataset.en = en;
      el.dataset.km = km;
      el.textContent = lang() === "km" ? km : en;
    }

    // read the bars: label + revenue
    function readData() {
      var rows = [];
      svg.querySelectorAll("g").forEach(function (g) {
        var bar = g.querySelector("path.bar");
        var label = g.querySelector("text.axis");
        if (!bar || !label) return;
        var m = /V\s*([\d.]+)/.exec(bar.getAttribute("d"));
        if (!m) return;
        var topY = parseFloat(m[1]) - RADIUS;
        var revenue = ((BASE_Y - topY) / (BASE_Y - TOP_Y)) * MAX_VALUE;
        var day = label.textContent.trim();
        // 1) data-* on the bar's <g> wins, 2) fallback list below, 3) just the day label
        var info = DAY_INFO[day] || {};
        var ds = g.dataset;
        if (ds.revenue !== undefined && !isNaN(parseFloat(ds.revenue))) revenue = parseFloat(ds.revenue);
        var orders = ds.orders !== undefined && ds.orders !== "" ? parseInt(ds.orders, 10) : info.orders;
        rows.push({
          day: day,
          date: ds.date || info.date || day,
          orders: orders,
          revenue: Math.round(revenue * 100) / 100
        });
      });
      return rows;
    }

    var wrap = null; // the table block, built the first time it is needed

    function buildTable() {
      var rows = readData();
      var totalRevenue = 0, totalOrders = 0;
      rows.forEach(function (r) {
        totalRevenue += r.revenue;
        if (typeof r.orders === "number") totalOrders += r.orders;
      });

      wrap = document.createElement("div");
      wrap.className = "table-wrap chart-table";
      wrap.hidden = true;

      var html =
        '<table class="data-table">' +
        "<thead><tr>" +
        '<th data-en="Date" data-km="កាលបរិច្ឆេទ">' + (lang() === "km" ? "កាលបរិច្ឆេទ" : "Date") + "</th>" +
        '<th class="num" data-en="Orders" data-km="ការបញ្ជាទិញ">' + (lang() === "km" ? "ការបញ្ជាទិញ" : "Orders") + "</th>" +
        '<th class="num" data-en="Revenue" data-km="ប្រាក់ចំណូល">' + (lang() === "km" ? "ប្រាក់ចំណូល" : "Revenue") + "</th>" +
        "</tr></thead><tbody>";

      rows.forEach(function (r) {
        html +=
          "<tr><td><strong>" + r.day + "</strong><small>" + r.date + "</small></td>" +
          '<td class="num">' + (typeof r.orders === "number" ? r.orders : "–") + "</td>" +
          '<td class="num">$' + r.revenue.toFixed(2) + "</td></tr>";
      });

      html +=
        "</tbody><tfoot><tr>" +
        '<td><strong data-en="Total" data-km="សរុប">' + (lang() === "km" ? "សរុប" : "Total") + "</strong></td>" +
        '<td class="num"><strong>' + totalOrders + "</strong></td>" +
        '<td class="num"><strong>$' + totalRevenue.toFixed(2) + "</strong></td>" +
        "</tr></tfoot></table>";

      wrap.innerHTML = html;
      chart.insertAdjacentElement("afterend", wrap);
    }

    var showingTable = false;

    button.type = "button";
    button.setAttribute("aria-pressed", "false");

    button.addEventListener("click", function () {
      if (!wrap) buildTable();
      showingTable = !showingTable;

      chart.hidden = showingTable;
      wrap.hidden = !showingTable;
      button.setAttribute("aria-pressed", String(showingTable));

      if (showingTable) setBi(button, "Show chart", "បង្ហាញក្រាហ្វ");
      else setBi(button, "Show table", "បង្ហាញតារាង");
    });
  });
})();





