// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAn2NjELWz1T_VoPQ8DNFq2usCcgHTS4H8",
  authDomain: "accident-alert-1e695.firebaseapp.com",
  databaseURL: "https://accident-alert-1e695-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "accident-alert-1e695",
  storageBucket: "accident-alert-1e695.appspot.com",
  messagingSenderId: "282171893961",
  appId: "1:282171893961:web:86684d5148005771208518",
  measurementId: "G-HVTP6Z0D78"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const accidentRef = database.ref("accidents/latest");

window.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("start-button");
  const resultDiv = document.getElementById("transcription-result");
  const errorMsg = document.getElementById("error-message");

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    startBtn.style.display = 'none';
    errorMsg.hidden = false;
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  const helpWords = ["help", "hep", "halp", "assist", "emergency"];
  const okWords = ["okay", "yes", "fine", "safe"];

  function askDriver() {
    const prompt = new SpeechSynthesisUtterance("Are you okay? Say help if you need help.");
    prompt.onend = () => recognition.start();
    window.speechSynthesis.speak(prompt);
  }

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.toLowerCase().trim();
    resultDiv.textContent = transcript;

    if (helpWords.some(word => transcript.includes(word))) {
      alert("🚨 ALERT: Sending help message to relatives and police!");
    } else if (okWords.some(word => transcript.includes(word))) {
      alert("✅ Driver is okay. No alert needed.");
    } else {
      alert("❓ Could not understand. Asking again...");
      askDriver();
    }
  };

  recognition.onerror = (e) => {
    console.error("Speech recognition error:", e);
    alert("⚠️ Speech recognition error. Please check microphone.");
  };

  // Button click
  startBtn.onclick = () => askDriver();

  // ✅ Listen to Firebase automatically
  accidentRef.on("value", (snapshot) => {
    const accident = snapshot.val();
    if (accident && accident.status === "detected") {
      askDriver(); // triggers automatically when hardware sends data
    }
  });
});
