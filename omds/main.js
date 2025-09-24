function toRad(deg) {
  return deg * Math.PI / 180;
}

function distanceBetweenCoords(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // distance in km
}

const characters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
"0", "1", "2", "3", "4", "5", "6", "7", "8", "9","!", "@", "#", "$", "%", "*", "(", ")", "-", "_", "=", "+", "[", "]", "{", "}", ";", ":", "'", ",", "/"];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function typeWriter(speed, text, element) {
    element.innerHTML = ""; // clear before typing
    for (let i = 0; i < text.length; i++) {
        for (let j = 0; j < 10; j++) { // number of random characters to show
            const randomChar = characters[Math.floor(Math.random() * characters.length)];
            element.innerHTML += randomChar;
            await sleep(speed/10);
            element.innerHTML = element.innerHTML.slice(0, -1); // remove last character
        }

        element.innerHTML += text.charAt(i);
        await sleep(speed);
    }
}


async function main(userLat, userLon) {
  const url1 = `https://opensky-network.org/api/states/all?lamin=${userLat-1}&lomin=${userLon-1}&lamax=${userLat+1}&lomax=${userLon+1}`;
    const res1 = await fetch(url1);
    const data1 = await res1.json();

    if (data1.states) {
        let closestPlane = null;
        let closestDistance = Infinity;
        let oritat = 0;
        let spd = 0;

        for (const plane of data1.states) {
            const lat = plane[6];
            const lon = plane[5];
            const alt = plane[15];
            if (lat === null || lon === null) continue;
            const callsign = plane[1].trim();

            const dist = distanceBetweenCoords(userLat, userLon, lat, lon);
            if (dist < closestDistance) {
                closestDistance = dist;
                closestPlane = callsign;
                oritat = plane[10];
                spd = plane[9];
            }
        };
        if (closestPlane) {
            
            if (closestPlane) {
              const url2 = `https://api.adsbdb.com/v0/callsign/${closestPlane}`;
                const res2 = await fetch(url2);
                const data2 = await res2.json();
                if (data2.error) {
                  console.error("API error:", data2.error);
                return;}

                typeWriter(50, closestPlane, document.getElementById("code"));
                typeWriter(50, data2.response.flightroute.origin.iata_code, document.getElementById("ori"));
                typeWriter(50, data2.response.flightroute.origin.name, document.getElementById("orismall"));
                typeWriter(50, data2.response.flightroute.destination.iata_code, document.getElementById("des"));
                typeWriter(50, data2.response.flightroute.destination.name, document.getElementById("dessmall"));
                typeWriter(50, closestDistance.toFixed(1) + " km", document.getElementById("distance"));
                if (spd) {
                  typeWriter(50, spd.toFixed(0) + " m/s", document.getElementById("speed"));
                }
                document.getElementById("planeimage").style.transform = `rotate(${oritat-90}deg)`;
            }
        }
    }
}

async function init() {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
          while (true) {

            main(position.coords.latitude, position.coords.longitude);
            await sleep(60000); // wait 1 minute before next update
          }
      },
      (error) => {
        console.error("Error getting location:", error);
      }
    );
  } else {
    console.log("Geolocation is not supported by this browser.");
  }
}

init();


