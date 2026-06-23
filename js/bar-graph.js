let labels = [];
let bars = {};
let graphWrapper;

// these are the colors of our bars
let colors = ["#D84C6F", "#1291D0", "#E67701", "#794AEF"];
let lightColors = [
  "rgba(216,76,111,0.15)",
  "rgba(18,145,208,0.15)",
  "rgba(230,119,1,0.15)",
  "rgba(121,74,239,0.15)",
];

// Colores de la ampolla para cada flor
const luzColores = {
  Rosas: "#e03030",
  Hortensias: "#2196f3",
  Claveles: "#ff00ff",
  Orquideas: "#8000ff",
};

// This function makes the bar graph
// it takes in a URL to a teachable machine model,
// so we can retrieve the labels of our classes for the bars
export async function setupBarGraph(URL) {
  // the metatadata json file contains the text labels of your model
  const metadataURL = `${URL}metadata.json`;
  // get the metadata from the file URL
  const response = await fetch(metadataURL);
  const json = await response.json();
  // get the names of the labels from the metadata of the model
  labels = json.labels;
  // get the area of the webpage we want to build the bar graph
  graphWrapper = document.getElementById("graph-wrapper");
  // make a bar in the graph for each label in the metadata
  labels.forEach((label, index) => makeBar(label, index));
}

// This function makes a bar in the graph
function makeBar(label, index) {
  // make the elements of the bar
  let barWrapper = document.createElement("div");
  let barEl = document.createElement("progress");
  let percentEl = document.createElement("span");
  let labelEl = document.createElement("span");
  labelEl.innerText = label;

  // assemble the elements
  barWrapper.appendChild(labelEl);
  barWrapper.appendChild(barEl);
  barWrapper.appendChild(percentEl);
  let graphWrapper = document.getElementById("graph-wrapper");
  graphWrapper.appendChild(barWrapper);

  // style the elements
  let color = colors[index % colors.length];
  let lightColor = lightColors[index % colors.length];
  barWrapper.style.color = color;
  barWrapper.style.setProperty("--color", color);
  barWrapper.style.setProperty("--color-light", lightColor);

  // save references to each element, so we can update them later
  bars[label] = {
    bar: barEl,
    percent: percentEl,
  };
}

export function updateBarGraph(data) {
  // Encontrar la flor con mayor probabilidad para el indicador visual
  let mayorProb = 0;
  let florDominante = null;
  data.forEach(({ className, probability }) => {
    if (probability > mayorProb) {
      mayorProb = probability;
      florDominante = className;
    }
  });

  data.forEach(({ className, probability }) => {
    let barElements = bars[className];
    let barElement = barElements.bar;
    let percentElement = barElements.percent;

    barElement.value = probability;

    let oldPrediction = percentElement.innerText;
    let newPrediction = convertToPercent(probability.toFixed(2));

    if (parseInt(oldPrediction) !== parseInt(newPrediction)) {
      percentElement.innerText = newPrediction;

      if (parseInt(newPrediction) === 90) {
        console.log("Cambiar color: " + className);

        if (className === "Rosas") {
          const COLOR_ROJO = 65262;
          changeColor(COLOR_ROJO);
        } else if (className === "Hortensias") {
          const COLOR_AZUL = 47125;
          changeColor(COLOR_AZUL);
        } else if (className === "Claveles") {
          const COLOR_ROSA = 16711935;
          changeColor(COLOR_ROSA);
        } else if (className === "Orquideas") {
          const COLOR_MORADO = 8388736;
          changeColor(COLOR_MORADO);
        }
      }
    }
  });

  // Actualizar indicador visual de la ampolla en la UI
  const luzEl = document.getElementById("luz-indicador");
  const florEl = document.getElementById("flor-detectada");
  if (luzEl && mayorProb > 0.75 && florDominante) {
    const color = luzColores[florDominante] || "#ffffff";
    luzEl.style.setProperty("--luz-color", color);
    luzEl.classList.add("activo");
    if (florEl) {
      florEl.innerText = florDominante;
      florEl.classList.add("visible");
    }
  } else if (luzEl) {
    luzEl.classList.remove("activo");
    if (florEl) florEl.classList.remove("visible");
  }
}

// This function converts a decimal number (between 0 and 1)
// to an integer percent (between 0% and 100%)
function convertToPercent(num) {
  num *= 100;
  num = Math.round(num);
  return `${num}%`;
}

function changeColor(color) {
  var hue = color;
  fetch(
    "http://192.168.1.100/api/yoihozikFD3cyzL5pb6HxiV1koYLZmkpDW9hro0A/lights/3/state",
    {
      //mode: "no-cors",
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      //body: JSON.stringify({ "on": true, "sat": 254, "bri": 254, "hue": hue }),
      body: JSON.stringify({ on: true, hue: hue }),
    },
  )
    .then(function (response) {
      return response.json();
    })
    .then(function (myJson) {
      //console.log("response:" + JSON.stringify(myJson[0].success["/lights/2/state/on"]));
      console.log(JSON.stringify(myJson));
    })
    .catch(function (error) {
      console.log("Error: " + error);
    });
}
