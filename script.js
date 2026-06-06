const form = document.getElementById("route-form");
const fromInput = document.getElementById("from-input");
const toInput = document.getElementById("to-input");
const resultSection = document.getElementById("result");
const statusText = document.getElementById("status");
const distanceText = document.getElementById("distance-text");
const placesText = document.getElementById("places");
const mapLink = document.getElementById("map-link");

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";

function showStatus(message) {
  statusText.textContent = message;
}

function calculateDistance(from, to) {
  const radians = (deg) => deg * (Math.PI / 180);
  const lat1 = radians(from.lat);
  const lon1 = radians(from.lon);
  const lat2 = radians(to.lat);
  const lon2 = radians(to.lon);
  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const earthRadiusKm = 6371;
  return earthRadiusKm * c;
}

async function geocode(query) {
  const params = new URLSearchParams({
    q: query,
    format: "json",
    addressdetails: "1",
    limit: "1",
  });

  const response = await fetch(`${NOMINATIM_BASE}?${params.toString()}`, {
    headers: {
      "Accept-Language": "ko",
      "User-Agent": "meter-example-app/1.0 (contact: example@example.com)",
    },
  });

  if (!response.ok) {
    throw new Error("검색 요청에 실패했습니다.");
  }

  const results = await response.json();
  return results[0] || null;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fromValue = fromInput.value.trim();
  const toValue = toInput.value.trim();

  if (!fromValue || !toValue) {
    return;
  }

  resultSection.classList.add("hidden");
  showStatus("검색 중... 잠시만 기다려주세요.");
  distanceText.textContent = "0 km";
  mapLink.href = "#";
  mapLink.removeAttribute("aria-disabled");
  form.querySelector("button").disabled = true;

  try {
    const [fromPlace, toPlace] = await Promise.all([geocode(fromValue), geocode(toValue)]);

    if (!fromPlace || !toPlace) {
      throw new Error("출발지 또는 도착지를 찾을 수 없습니다. 정확한 지명을 입력해 주세요.");
    }

    const distanceKm = calculateDistance(
      { lat: parseFloat(fromPlace.lat), lon: parseFloat(fromPlace.lon) },
      { lat: parseFloat(toPlace.lat), lon: parseFloat(toPlace.lon) }
    );

    distanceText.textContent = `${distanceKm.toFixed(2)} km`;
    placesText.innerHTML = `출발지: <strong>${fromPlace.display_name}</strong><br>도착지: <strong>${toPlace.display_name}</strong>`;
    mapLink.href = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${fromPlace.lat}%2C${fromPlace.lon}%3B${toPlace.lat}%2C${toPlace.lon}`;
    mapLink.textContent = "지도에서 보기";
    showStatus("정상적으로 조회되었습니다.");
    resultSection.classList.remove("hidden");
  } catch (error) {
    showStatus(error.message || "문제가 발생했습니다. 다시 시도해 주세요.");
    resultSection.classList.remove("hidden");
  } finally {
    form.querySelector("button").disabled = false;
  }
});
