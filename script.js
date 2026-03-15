let arr = [];
let isSearching = false;
const SPEED = 700;

const arrayInput = document.getElementById("arrayInput");
const targetInput = document.getElementById("targetInput");
const algoSelect = document.getElementById("algoSelect");
const arrayContainer = document.getElementById("arrayContainer");
const statusBox = document.getElementById("statusBox");
const stepsList = document.getElementById("stepsList");
const randomBtn = document.getElementById("randomBtn");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");

randomBtn.addEventListener("click", generateRandomSortedArray);
startBtn.addEventListener("click", startSearch);
resetBtn.addEventListener("click", resetVisualization);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function updateStatus(message) {
  if (statusBox) {
    statusBox.textContent = "Status: " + message;
  }
}

function addStep(message) {
  if (!stepsList) return;
  const li = document.createElement("li");
  li.textContent = message;
  stepsList.appendChild(li);
}

function clearSteps() {
  if (stepsList) {
    stepsList.innerHTML = "";
  }
}

function parseArray() {
  const input = arrayInput.value.trim();

  if (!input) return [];

  return input
    .split(",")
    .map((item) => parseInt(item.trim()))
    .filter((item) => !isNaN(item));
}

function renderArray() {
  arrayContainer.innerHTML = "";

  arr.forEach((value, index) => {
    const box = document.createElement("div");
    box.className = "box";
    box.id = "box-" + index;

    box.innerHTML = `
      ${value}
      <div class="index">${index}</div>
    `;

    arrayContainer.appendChild(box);
  });
}

function clearHighlights() {
  const boxes = document.querySelectorAll(".box");
  boxes.forEach((box) => {
    box.classList.remove("active", "found", "discarded", "mid");
  });
}

function generateArray() {
  arr = parseArray();

  if (arr.length === 0) {
    updateStatus("Please enter a valid array.");
    clearSteps();
    addStep("Invalid array input.");
    return;
  }

  renderArray();
  clearSteps();
  updateStatus("Array generated successfully.");
  addStep("Array generated successfully.");
}

function generateRandomSortedArray() {
  const temp = [];
  const size = 10;

  while (temp.length < size) {
    const num = Math.floor(Math.random() * 100) + 1;
    if (!temp.includes(num)) {
      temp.push(num);
    }
  }

  temp.sort((a, b) => a - b);
  arr = temp;
  arrayInput.value = arr.join(", ");
  renderArray();
  clearSteps();
  updateStatus("Random sorted array generated.");
  addStep("Random sorted array generated.");
}

function resetVisualization() {
  clearHighlights();
  clearSteps();
  updateStatus("Visualization reset.");
  addStep("Visualization reset.");
}

async function startSearch() {
  if (isSearching) return;

  arr = parseArray();
  const target = parseInt(targetInput.value);
  const algo = algoSelect.value;

  if (arr.length === 0 || isNaN(target)) {
    updateStatus("Please enter a valid array and target.");
    clearSteps();
    addStep("Invalid input. Enter proper array and target.");
    return;
  }

  clearSteps();

  if (algo === "binary" || algo === "fibonacci") {
    arr.sort((a, b) => a - b);
    arrayInput.value = arr.join(", ");
    addStep(`${capitalize(algo)} Search needs sorted array.`);
    addStep(`Sorted array is [${arr.join(", ")}].`);
  }

  renderArray();
  clearHighlights();
  isSearching = true;

  addStep(`${capitalize(algo)} Search started for target ${target}.`);

  if (algo === "linear") {
    await linearSearch(target);
  } else if (algo === "binary") {
    await binarySearch(target);
  } else if (algo === "fibonacci") {
    await fibonacciSearch(target);
  }

  isSearching = false;
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

async function linearSearch(target) {
  updateStatus("Starting Linear Search...");

  for (let i = 0; i < arr.length; i++) {
    clearHighlights();

    const box = document.getElementById("box-" + i);
    box.classList.add("active");

    updateStatus(`Checking index ${i}, value = ${arr[i]}`);
    addStep(`Step ${i + 1}: Compare ${target} with ${arr[i]} at index ${i}.`);

    await sleep(SPEED);

    if (arr[i] === target) {
      box.classList.remove("active");
      box.classList.add("found");
      updateStatus(`Element ${target} found at index ${i}.`);
      addStep(`Target ${target} found at index ${i}.`);
      return;
    } else {
      box.classList.remove("active");
      box.classList.add("discarded");
      addStep(`${arr[i]} is not equal to ${target}.`);
    }
  }

  updateStatus(`Element ${target} not found.`);
  addStep(`Target ${target} not found in array.`);
}

async function binarySearch(target) {
  updateStatus("Starting Binary Search...");

  let left = 0;
  let right = arr.length - 1;
  let step = 1;

  while (left <= right) {
    clearHighlights();

    for (let i = 0; i < arr.length; i++) {
      if (i < left || i > right) {
        document.getElementById("box-" + i).classList.add("discarded");
      }
    }

    let mid = Math.floor((left + right) / 2);
    const midBox = document.getElementById("box-" + mid);
    midBox.classList.add("mid");

    updateStatus(`Left = ${left}, Right = ${right}, Mid = ${mid}`);
    addStep(
      `Step ${step}: left = ${left}, right = ${right}, mid = ${mid}, compare ${target} with ${arr[mid]}.`
    );

    await sleep(SPEED);

    if (arr[mid] === target) {
      midBox.classList.remove("mid");
      midBox.classList.add("found");
      updateStatus(`Element ${target} found at index ${mid}.`);
      addStep(`Target ${target} found at index ${mid}.`);
      return;
    } else if (arr[mid] < target) {
      addStep(`${arr[mid]} is smaller than ${target}, move right.`);
      left = mid + 1;
    } else {
      addStep(`${arr[mid]} is greater than ${target}, move left.`);
      right = mid - 1;
    }

    step++;
  }

  updateStatus(`Element ${target} not found.`);
  addStep(`Target ${target} not found in array.`);
}

async function fibonacciSearch(target) {
  updateStatus("Starting Fibonacci Search...");

  let n = arr.length;
  let fib2 = 0;
  let fib1 = 1;
  let fib = fib1 + fib2;

  while (fib < n) {
    fib2 = fib1;
    fib1 = fib;
    fib = fib1 + fib2;
  }

  let offset = -1;
  let step = 1;

  addStep("Initialize Fibonacci numbers.");

  while (fib > 1) {
    clearHighlights();

    let i = Math.min(offset + fib2, n - 1);
    const box = document.getElementById("box-" + i);
    box.classList.add("active");

    updateStatus(`Checking index ${i}, value = ${arr[i]}`);
    addStep(`Step ${step}: Compare ${target} with ${arr[i]} at index ${i}.`);

    await sleep(SPEED);

    if (arr[i] < target) {
      box.classList.remove("active");
      box.classList.add("discarded");
      addStep(`${arr[i]} is smaller than ${target}, move right.`);

      fib = fib1;
      fib1 = fib2;
      fib2 = fib - fib1;
      offset = i;
    } else if (arr[i] > target) {
      box.classList.remove("active");
      box.classList.add("discarded");
      addStep(`${arr[i]} is greater than ${target}, move left.`);

      fib = fib2;
      fib1 = fib1 - fib2;
      fib2 = fib - fib1;
    } else {
      box.classList.remove("active");
      box.classList.add("found");
      updateStatus(`Element ${target} found at index ${i}.`);
      addStep(`Target ${target} found at index ${i}.`);
      return;
    }

    step++;
  }

  if (fib1 && offset + 1 < n && arr[offset + 1] === target) {
    clearHighlights();
    const box = document.getElementById("box-" + (offset + 1));
    box.classList.add("found");
    updateStatus(`Element ${target} found at index ${offset + 1}.`);
    addStep(`Final check: target ${target} found at index ${offset + 1}.`);
    return;
  }

  updateStatus(`Element ${target} not found.`);
  addStep(`Target ${target} not found in array.`);
}

generateArray();