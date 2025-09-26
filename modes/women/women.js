const stations = [
  "New Delhi",
  "Mumbai",
  "Kolkata",
  "Chennai",
  "Bengaluru",
  "Hyderabad",
  "Ahmedabad",
  "Pune",
  "Surat",
  "Jaipur",
  "Lucknow",
  "Kanpur",
  "Patna",
  "Bhopal",
  "Indore",
  "Nagpur",
  "Vadodara",
  "Kochi",
  "Coimbatore",
  "Madurai",
  "Visakhapatnam",
  "Bhubaneswar",
  "Patiala",
  "Ranchi",
  "Raipur",
  "Dehradun",
  "Agra",
  "Jodhpur",
  "Thiruvananthapuram",
  "Guwahati"
];

const fromSelect = document.getElementById("fromStation");
const toSelect = document.getElementById("toStation");
const resultDiv = document.getElementById("result");
const mapDiv = document.getElementById("map");
const mapPlaceholder = document.getElementById("mapPlaceholder");
const searchBtn = document.getElementById("searchBtn");

let map;
let polyline;


stations.forEach((st) => {
  const option1 = document.createElement("option");
  option1.value = st;
  option1.textContent = st;
  fromSelect.appendChild(option1);

  const option2 = document.createElement("option");
  option2.value = st;
  option2.textContent = st;
  toSelect.appendChild(option2);
});

searchBtn.addEventListener("click", () => {
  const from = fromSelect.value;
  const to = toSelect.value;

  resultDiv.innerHTML = "";
  // Hide map and show placeholder before search
  mapDiv.style.display = "none";
  mapPlaceholder.style.display = "flex";

  if (from === to) {
    resultDiv.innerHTML =
      '<p style="color:red;">Please select different stations.</p>';
    return;
  }

  fetch("http://127.0.0.1:5000/api/dijkstra", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      start: from,
      end: to,
      mode: "women"
    })
  })
    .then((res) => res.json())
    .then((data) => {
      if (!data.path || data.path.length === 0) {
        resultDiv.innerHTML = "<p>No route found.</p>";
        return;
      }

      resultDiv.innerHTML = `
        <p><strong>Route:</strong> ${data.path.join(" → ")}</p>
        <p><strong>Total Travel Time:</strong> ${data.totalTime} minutes</p>
        <p><strong>Buses:</strong> ${data.buses.join(", ")}</p>
      `;

      if (!data.coordinates || data.coordinates.length === 0) {
        resultDiv.innerHTML +=
          '<p style="color:red;">No coordinates available to display map.</p>';
        return;
      }

      // Show map and hide placeholder once data is ready
      mapDiv.style.display = "block";
      mapPlaceholder.style.display = "none";

      if (!map) {
        // Initialize map on first load
        map = L.map("map").setView(data.coordinates[0], 6);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 18,
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
      } else {
        // Reset view and clear old layers except tileLayer
        map.setView(data.coordinates[0], 6);
        if (polyline) polyline.remove();

        // Remove markers only (keep tile layer)
        map.eachLayer((layer) => {
          if (layer instanceof L.Marker) {
            map.removeLayer(layer);
          }
        });
      }

      // Draw the route polyline in pink
      polyline = L.polyline(data.coordinates, {
        color: "pink",
        weight: 5,
        opacity: 0.8,
      }).addTo(map);

      // Add markers for each station with popup
      data.path.forEach((station, i) => {
        L.marker(data.coordinates[i])
          .addTo(map)
          .bindPopup(station);
      });

      // Fit map to show full route
      map.fitBounds(polyline.getBounds());
    })
    .catch((err) => {
      resultDiv.innerHTML =
        '<p style="color:red;">Error fetching route from server.</p>';
      console.error(err);
    });
});
