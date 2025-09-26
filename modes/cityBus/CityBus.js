const stations = [
  "Clement Town",
  "Raipur",
  "I.S.B.T",
  "Laal Pul",
  "Clock Tower",
  "Dilaram Chowk",
  "Paltan Bazaar",
  "Rajpur Road",
  "Jakhan",
  "Prem Nagar",
  "Majra",
  "Balliwala",
  "Kishanpur",
  "Vikasnagar",
  "Sahaspur"
];

const fromSelect = document.getElementById("fromStation");
const toSelect = document.getElementById("toStation");
const resultDiv = document.getElementById("result");
const mapDiv = document.getElementById("map");
const searchBtn = document.getElementById("searchBtn");

let map;
let polyline;

// Populate dropdowns
function populateStations() {
  fromSelect.innerHTML = "";
  toSelect.innerHTML = "";

  stations.forEach((station) => {
    const option1 = document.createElement("option");
    option1.value = station;
    option1.textContent = station;
    fromSelect.appendChild(option1);

    const option2 = document.createElement("option");
    option2.value = station;
    option2.textContent = station;
    toSelect.appendChild(option2);
  });
}

function initMap(coordinates, path) {
  const placeholder = document.querySelector("#map .placeholder");
  if (placeholder) placeholder.remove(); // Remove "Map will appear here"

  if (!map) {
    map = L.map("map").setView(coordinates[0], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);
  } else {
    map.setView(coordinates[0], 13);
    if (polyline) polyline.remove();
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) map.removeLayer(layer);
    });
  }

  polyline = L.polyline(coordinates, { color: "blue", weight: 5 }).addTo(map);

  path.forEach((station, idx) => {
    L.marker(coordinates[idx]).addTo(map).bindPopup(station);
  });
}

async function searchBus() {
  const from = fromSelect.value;
  const to = toSelect.value;

  resultDiv.textContent = "";

  if (from === to) {
    resultDiv.textContent = "Please select different stations for From and To.";
    return;
  }

  try {
    const res = await fetch("http://127.0.0.1:5000/api/dijkstra", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start: from, end: to }),
    });

    const data = await res.json();

    if (!data.path || data.path.length === 0) {
      resultDiv.textContent = "No route found between selected stations.";
      return;
    }

    // Show route info
    resultDiv.innerHTML = `
      <p><strong>Route:</strong> ${data.path.join(" → ")}</p>
      <p><strong>Total Travel Time:</strong> ${data.totalTime} minutes</p>
      <p><strong>Buses:</strong> ${data.buses.join(", ")}</p>
    `;

    initMap(data.coordinates, data.path);
  } catch (err) {
    resultDiv.textContent = "Error fetching route from server.";
    console.error(err);
  }
}

populateStations();
searchBtn.addEventListener("click", searchBus);
