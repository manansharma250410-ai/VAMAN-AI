"use strict";

const statusText = document.getElementById("status");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const commandInput = document.getElementById("commandInput");
const sendButton = document.getElementById("sendButton");
const responseText = document.getElementById("response");

let isActive = false;
let recognition = null;

function updateStatus(message) {
  if (statusText) {
    statusText.textContent = message;
  }
}

function respond(message) {
  if (responseText) {
    responseText.textContent = message;
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = "en-IN";
    speechSynthesis.speak(speech);
  }
}

function activateAssistant() {
  isActive = true;
  updateStatus("VAMAN is active");
  respond("Hello! I am VAMAN. How can I help you?");
}

function deactivateAssistant() {
  isActive = false;

  if (recognition) {
    recognition.stop();
  }

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  updateStatus("VAMAN is inactive");
}

function processCommand(command) {
  const text = command.toLowerCase().trim();

  if (!text) return;

  if (text.includes("hello") || text.includes("hi")) {
    respond("Hello! How can I help you?");
  } else if (text.includes("your name")) {
    respond("My name is VAMAN.");
  } else if (text.includes("time")) {
    respond("The current time is " +
      new Date().toLocaleTimeString());
  } else if (text.includes("date")) {
    respond("Today is " +
      new Date().toLocaleDateString());
  } else if (text.includes("stop")) {
    deactivateAssistant();
    respond("Assistant deactivated.");
  } else {
    respond("I do not understand that command yet.");
  }
}

function startVoiceRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    updateStatus("Voice recognition is not supported in this browser.");
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    updateStatus("Listening...");
  };

  recognition.onresult = (event) => {
    const command =
      event.results[0][0].transcript;

    if (commandInput) {
      commandInput.value = command;
    }

    processCommand(command);
  };

  recognition.onerror = () => {
    updateStatus("Voice recognition error.");
  };

  recognition.onend = () => {
    if (isActive) {
      updateStatus("VAMAN is active");
    }
  };

  try {
    recognition.start();
  } catch (error) {
    updateStatus("Could not start voice recognition.");
  }
}

if (startButton) {
  startButton.addEventListener("click", () => {
    activateAssistant();
    startVoiceRecognition();
  });
}

if (stopButton) {
  stopButton.addEventListener("click", () => {
    deactivateAssistant();
  });
}

if (sendButton) {
  sendButton.addEventListener("click", () => {
    if (commandInput) {
      processCommand(commandInput.value);
      commandInput.value = "";
    }
  });
}

if (commandInput) {
  commandInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && sendButton) {
      sendButton.click();
    }
  });
}

updateStatus("VAMAN is ready");
