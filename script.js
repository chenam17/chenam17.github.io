// A tiny fake serial console. Purely optional: everything it prints is also on the page.
const out = document.getElementById("console-out");
const form = document.getElementById("console-form");
const input = document.getElementById("console-input");
const led = document.getElementById("led");

const history = [];
let historyIndex = 0;

function print(text) {
  out.textContent += "\n" + text;
  out.scrollTop = out.scrollHeight;
}

// Simulated quadrature encoder: RPM from counts over a measured time delta,
// the same idea as the firmware I wrote for the Bioastronautics team.
function simulateRpm() {
  const countsPerRev = 2048;          // 512-line encoder x4 quadrature decoding
  const targetRpm = 120 + Math.random() * 60;
  const lines = ["# simulated encoder, CPR = " + countsPerRev, "dt_ms   counts   rpm"];
  for (let i = 0; i < 5; i++) {
    const dtMs = 9 + Math.random() * 2;  // sampling jitter
    const counts = Math.round((targetRpm / 60000) * countsPerRev * dtMs);
    const rpm = (counts / countsPerRev) / dtMs * 60000;
    lines.push(dtMs.toFixed(2).padEnd(8) + String(counts).padEnd(9) + rpm.toFixed(1));
  }
  lines.push("# measuring dt each sample (instead of assuming it) keeps jitter out of the estimate");
  return lines.join("\n");
}

const commands = {
  help: () =>
    "commands: whoami, projects, skills, rpm, led, ask, contact, resume, clear",
  whoami: () =>
    "Alice Chen. Computer Engineering at U-M, class of 2029.\nEmbedded firmware, autonomy, and health sensing.",
  projects: () => {
    document.getElementById("projects").scrollIntoView();
    return "MOLLUSCA        microplastic-removal robot (SEA Lab)\n" +
           "Mediyoda        heart rate from XR eyewear (MNI Lab)\n" +
           "Bioastronautics motor control for a Mars habitat robot\n" +
           "Self-parking    autonomous ride-on vehicle (ELISA Lab)";
  },
  skills: () =>
    "C, C++, Python, Java | STM32, Arduino, CAN, Verilog | ROS, LiDAR, MAVLink",
  rpm: simulateRpm,
  led: () => {
    led.classList.toggle("on");
    return "GPIO PA5 -> " + (led.classList.contains("on") ? "HIGH (LED on)" : "LOW (LED off)");
  },
  ask: () =>
    "ask me about: AI consciousness, Arduino, FIRST Robotics, the Premier League, The Office",
  contact: () =>
    "email: chenam@umich.edu\nlinkedin: linkedin.com/in/alice-chen-623153269",
  resume: () => {
    window.open("resume.pdf", "_blank");
    return "opening resume.pdf ...";
  },
  clear: () => {
    out.textContent = "";
    return null;
  },
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const raw = input.value.trim();
  input.value = "";
  if (!raw) return;

  history.push(raw);
  historyIndex = history.length;

  const cmd = raw.toLowerCase().split(/\s+/)[0];
  print("alice@stm32:~$ " + raw);
  const handler = commands[cmd];
  const result = handler ? handler() : "command not found: " + cmd + ". Try: help";
  if (result !== null) print(result);
});

// Up/down arrows scroll through past commands, like a real shell.
input.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" && historyIndex > 0) {
    historyIndex--;
    input.value = history[historyIndex];
    event.preventDefault();
  } else if (event.key === "ArrowDown") {
    historyIndex = Math.min(historyIndex + 1, history.length);
    input.value = history[historyIndex] || "";
    event.preventDefault();
  }
});
