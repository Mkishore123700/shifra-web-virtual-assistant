# Shifra — Web-Based Virtual Assistant

Shifra is a lightweight browser-based virtual assistant built with HTML, CSS and JavaScript.

## Features

- Voice commands using the Web Speech API
- Text commands
- Text-to-speech responses
- Time and date
- Open Google, YouTube and Instagram
- YouTube search
- Weather lookup with OpenWeatherMap
- Wikipedia summaries
- Basic coding concept explanations
- To-do list with browser localStorage
- Light, blue and dark themes
- Google search fallback for unknown commands

## Project Structure

```text
Shifra_Web_Virtual_Assistant/
├── index.html
├── style.css
├── script.js
├── README.md
└── .gitignore
```

## How to Run

1. Download/clone the repository.
2. Open the project in Visual Studio Code.
3. Open `index.html` in a modern browser.

For the most reliable microphone behavior, run it through a local server such as VS Code Live Server.

## Weather API Setup

The weather feature uses OpenWeatherMap.

Open `script.js` and replace:

```javascript
const WEATHER_API_KEY = "YOUR_API_KEY_HERE";
```

with your own API key.

Do **not** commit a real API key to a public GitHub repository. For a production version, move API access behind a server or use environment variables.

## Example Commands

```text
hello
what is the time
what is the date
open youtube
open google
open instagram
search youtube for python tutorial
weather in Bengaluru
tell me about computer science
what is python
add to my list complete project
show my list
remove task complete project
change theme to blue
change theme to light
change theme to dark
```

## Technologies

- HTML5
- CSS3
- JavaScript
- Web Speech API
- Speech Synthesis API
- OpenWeatherMap REST API
- Wikipedia REST API
- Browser localStorage

## Notes

This repository is a clean reconstruction of the implementation described in the submitted Shifra mini-project report. The report contains some abbreviated code sections (`... other commands ...`), so the missing command branches have been reconstructed to match the documented requirements and features rather than claiming to be the exact original source files.

The report also documents a browser compatibility limitation for speech recognition; Chromium-based browsers are recommended.
