const $ = (id) => document.getElementById(id);

const voiceBtn = $("voiceBtn");
const sendBtn = $("sendBtn");
const commandInput = $("commandInput");
const response = $("response");
const heard = $("heard");
const greeting = $("greeting");
const statusEl = $("status");
const todoForm = $("todoForm");
const todoInput = $("todoInput");
const todoList = $("todoList");
const emptyTodos = $("emptyTodos");
const clearTodosBtn = $("clearTodosBtn");

const WEATHER_API_KEY = "YOUR_API_KEY_HERE";
const TODO_KEY = "shifra_todos";

function speak(text) {
  response.textContent = text;

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  }
}

function setGreeting() {
  const hour = new Date().getHours();
  let message = "Good evening";
  if (hour < 12) message = "Good morning";
  else if (hour < 18) message = "Good afternoon";
  greeting.textContent = `${message}! I am Shifra. How can I help you?`;
}

function getTodos() {
  try {
    return JSON.parse(localStorage.getItem(TODO_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos(todos) {
  localStorage.setItem(TODO_KEY, JSON.stringify(todos));
}

function renderTodos() {
  const todos = getTodos();
  todoList.innerHTML = "";
  emptyTodos.style.display = todos.length ? "none" : "block";

  todos.forEach((todo, index) => {
    const li = document.createElement("li");

    const text = document.createElement("span");
    text.textContent = todo;

    const button = document.createElement("button");
    button.className = "delete-btn";
    button.type = "button";
    button.textContent = "×";
    button.title = "Delete task";
    button.addEventListener("click", () => deleteTodo(index));

    li.append(text, button);
    todoList.appendChild(li);
  });
}

function addTodo(task, announce = true) {
  const cleanTask = task.trim();
  if (!cleanTask) {
    speak("What task would you like to add?");
    return;
  }

  const todos = getTodos();
  todos.push(cleanTask);
  saveTodos(todos);
  renderTodos();

  if (announce) speak(`I've added "${cleanTask}" to your to-do list.`);
}

function deleteTodo(index) {
  const todos = getTodos();
  const removed = todos.splice(index, 1)[0];

  saveTodos(todos);
  renderTodos();

  if (removed) speak(`I've removed "${removed}" from your list.`);
}

function showTodoList() {
  const todos = getTodos();

  if (!todos.length) {
    speak("Your to-do list is empty.");
    return;
  }

  speak(`You have ${todos.length} task${todos.length === 1 ? "" : "s"}: ${todos.join(", ")}.`);
}

async function getWeather(city) {
  if (!WEATHER_API_KEY || WEATHER_API_KEY === "YOUR_API_KEY_HERE") {
    speak("Weather needs an OpenWeatherMap API key. Add your key in script.js first.");
    return;
  }

  const cleanCity = city.trim();
  if (!cleanCity) {
    speak("Please tell me a city name.");
    return;
  }

  statusEl.textContent = "Getting weather...";

  try {
    const url =
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cleanCity)}` +
      `&appid=${encodeURIComponent(WEATHER_API_KEY)}&units=metric`;

    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok || data.cod !== 200) {
      speak(data.message || `I couldn't find weather for ${cleanCity}.`);
      return;
    }

    const temp = Math.round(data.main.temp);
    const description = data.weather?.[0]?.description || "current conditions";
    const message =
      `The current weather in ${data.name} is ${temp} degrees Celsius with ${description}.`;

    speak(message);
  } catch (error) {
    speak("Sorry, I'm having trouble connecting to the weather service.");
  } finally {
    statusEl.textContent = "Ready";
  }
}

async function getWikipediaSummary(topic) {
  const cleanTopic = topic.trim();

  if (!cleanTopic) {
    speak("Please tell me what topic you want to know about.");
    return;
  }

  statusEl.textContent = "Searching Wikipedia...";

  try {
    const url =
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTopic)}`;

    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok || data.type !== "standard" || !data.extract) {
      speak(`Sorry, I couldn't find a Wikipedia summary for ${cleanTopic}.`);
      return;
    }

    // Keep spoken output manageable while showing the full summary in the UI.
    response.textContent = data.extract;
    const spokenText = data.extract.length > 600
      ? data.extract.slice(0, 600) + "..."
      : data.extract;
    speak(spokenText);
  } catch (error) {
    speak("Sorry, I'm having trouble connecting to Wikipedia.");
  } finally {
    statusEl.textContent = "Ready";
  }
}

function openWebsite(site) {
  const sites = {
    google: "https://www.google.com/",
    youtube: "https://www.youtube.com/",
    instagram: "https://www.instagram.com/"
  };

  if (!sites[site]) return;

  speak(`Opening ${site}.`);
  window.open(sites[site], "_blank", "noopener,noreferrer");
}

function searchYouTube(query) {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    openWebsite("youtube");
    return;
  }

  speak(`Searching YouTube for ${cleanQuery}.`);
  window.open(
    `https://www.youtube.com/results?search_query=${encodeURIComponent(cleanQuery)}`,
    "_blank",
    "noopener,noreferrer"
  );
}

function changeTheme(theme) {
  document.body.classList.remove("theme-light", "theme-blue");

  if (theme === "light") {
    document.body.classList.add("theme-light");
    speak("I changed the theme to light.");
  } else if (theme === "blue") {
    document.body.classList.add("theme-blue");
    speak("I changed the theme to blue.");
  } else {
    speak("I changed the theme to dark.");
  }
}

function explainCodingConcept(topic) {
  const concepts = {
    python: "Python is a high-level programming language known for simple syntax and broad use in web development, automation, data science and artificial intelligence.",
    javascript: "JavaScript is a programming language used to make web pages interactive and to build applications in browsers and on servers.",
    html: "HTML stands for HyperText Markup Language. It defines the structure and content of web pages.",
    css: "CSS stands for Cascading Style Sheets. It controls the appearance, layout and responsive design of web pages.",
    api: "An API, or Application Programming Interface, allows different software systems to communicate with each other."
  };

  if (concepts[topic]) {
    speak(concepts[topic]);
  } else {
    getWikipediaSummary(topic);
  }
}

async function takeCommand(rawMessage) {
  const message = rawMessage.trim().toLowerCase();

  if (!message) return;

  heard.textContent = `Command: ${rawMessage}`;
  statusEl.textContent = "Processing...";

  // Greeting
  if (message.includes("hello") || message.includes("hey") || message === "hi") {
    speak("Hello! What can I help you with?");
  }

  // Time
  else if (message.includes("time")) {
    const time = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit"
    });
    speak(`The current time is ${time}.`);
  }

  // Date
  else if (message.includes("date") || message.includes("today")) {
    const date = new Date().toLocaleDateString([], {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    speak(`Today is ${date}.`);
  }

  // Websites
  else if (message.includes("open youtube")) {
    openWebsite("youtube");
  }
  else if (message.includes("open instagram")) {
    openWebsite("instagram");
  }
  else if (message.includes("open google")) {
    openWebsite("google");
  }

  // YouTube search
  else if (message.startsWith("search youtube for")) {
    searchYouTube(message.replace("search youtube for", "").trim());
  }
  else if (message.startsWith("youtube search")) {
    searchYouTube(message.replace("youtube search", "").trim());
  }

  // Weather
  else if (message.startsWith("weather in")) {
    await getWeather(message.replace("weather in", "").trim());
  }
  else if (message.startsWith("weather")) {
    const city = message.replace("weather", "").replace("in", "").trim();
    await getWeather(city);
  }

  // To-do add
  else if (message.startsWith("add to my list")) {
    addTodo(message.substring("add to my list".length).trim());
  }
  else if (message.startsWith("add task")) {
    addTodo(message.substring("add task".length).trim());
  }

  // To-do view
  else if (
    message.includes("show my list") ||
    message.includes("show todo") ||
    message.includes("show to do") ||
    message.includes("my tasks")
  ) {
    showTodoList();
  }

  // To-do remove
  else if (message.startsWith("remove task")) {
    const taskName = message.replace("remove task", "").trim();
    const todos = getTodos();
    const index = todos.findIndex(t => t.toLowerCase() === taskName);

    if (index === -1) {
      speak(`I couldn't find "${taskName}" in your list.`);
    } else {
      deleteTodo(index);
    }
  }

  // Theme
  else if (message.includes("theme") && message.includes("light")) {
    changeTheme("light");
  }
  else if (message.includes("theme") && message.includes("blue")) {
    changeTheme("blue");
  }
  else if (message.includes("theme") && message.includes("dark")) {
    changeTheme("dark");
  }

  // Basic coding concepts
  else if (message.includes("what is python") || message.includes("explain python")) {
    explainCodingConcept("python");
  }
  else if (message.includes("what is javascript") || message.includes("explain javascript")) {
    explainCodingConcept("javascript");
  }
  else if (message.includes("what is html") || message.includes("explain html")) {
    explainCodingConcept("html");
  }
  else if (message.includes("what is css") || message.includes("explain css")) {
    explainCodingConcept("css");
  }

  // Wikipedia
  else if (
    message.startsWith("tell me about ") ||
    message.startsWith("who is ") ||
    message.startsWith("what is ")
  ) {
    let topic = message
      .replace("tell me about ", "")
      .replace("who is ", "")
      .replace("what is ", "")
      .trim();

    if (["python", "javascript", "html", "css"].includes(topic)) {
      explainCodingConcept(topic);
    } else {
      await getWikipediaSummary(topic);
    }
  }

  // Exit/stop speech
  else if (message.includes("stop speaking") || message === "stop") {
    window.speechSynthesis?.cancel();
    response.textContent = "Speech stopped.";
  }

  // Fallback
  else {
    const query = message.replace(/^shifra[,\s]*/, "").trim();
    speak(`I don't have that command. I will search Google for "${query}".`);
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  statusEl.textContent = "Ready";
}

function submitTypedCommand() {
  const command = commandInput.value.trim();
  if (!command) return;

  takeCommand(command);
  commandInput.value = "";
  commandInput.focus();
}

// Voice recognition
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onstart = () => {
    statusEl.textContent = "Listening...";
    voiceBtn.textContent = "🔴 Listening...";
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    heard.textContent = `Heard: ${transcript}`;
    takeCommand(transcript);
  };

  recognition.onerror = (event) => {
    statusEl.textContent = "Ready";

    if (event.error === "not-allowed") {
      speak("Microphone permission was denied. You can still type commands.");
    } else {
      speak("Sorry, I couldn't understand the voice command. Please try again.");
    }
  };

  recognition.onend = () => {
    statusEl.textContent = "Ready";
    voiceBtn.textContent = "🎙️ Talk to Shifra";
  };

  voiceBtn.addEventListener("click", () => {
    try {
      recognition.start();
    } catch {
      // Prevent errors if the button is clicked while recognition is already running.
    }
  });
} else {
  voiceBtn.disabled = true;
  voiceBtn.textContent = "🎙️ Voice not supported";
  statusEl.textContent = "Text mode";
}

sendBtn.addEventListener("click", submitTypedCommand);

commandInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") submitTypedCommand();
});

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTodo(todoInput.value);
  todoInput.value = "";
  todoInput.focus();
});

clearTodosBtn.addEventListener("click", () => {
  const todos = getTodos();

  if (!todos.length) {
    speak("Your to-do list is already empty.");
    return;
  }

  localStorage.removeItem(TODO_KEY);
  renderTodos();
  speak("I've cleared your to-do list.");
});

document.querySelectorAll(".example").forEach(button => {
  button.addEventListener("click", () => {
    commandInput.value = button.dataset.command;
    submitTypedCommand();
  });
});

setGreeting();
renderTodos();
