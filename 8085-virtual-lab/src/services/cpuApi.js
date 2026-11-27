const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api";

let sessionId = null;
let sessionPromise = null;

// Common headers for every API request
function getHeaders() {
  return {
    "Content-Type": "application/json",
    ...(sessionId ? { "X-Session-ID": sessionId } : {}),
  };
}

// Common API request function
async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || data.status === "error") {
    throw new Error(data.message || "API request failed.");
  }

  return data;
}

// Create CPU session
export async function createSession() {
  if (sessionPromise) {
    return sessionPromise;
  }

  sessionPromise = apiRequest("/session", {
    method: "POST",
  })
    .then((data) => {
      sessionId = data.session_id;
      return data;
    })
    .catch((error) => {
      sessionPromise = null;
      throw error;
    });

  return sessionPromise;
}

// Get CPU state
export async function getCPUState() {
  return apiRequest("/state");
}

// Update CPU registers
export async function updateRegisters(registers, PC, SP) {
  return apiRequest("/registers", {
    method: "POST",
    body: JSON.stringify({
      registers,
      ...(PC !== undefined ? { PC } : {}),
      ...(SP !== undefined ? { SP } : {}),
    }),
  });
}

// Load program into memory
export async function loadProgram(program, startAddress = "2000H") {
  return apiRequest("/load", {
    method: "POST",
    body: JSON.stringify({
      program,
      start_address: startAddress,
    }),
  });
}

// Execute one instruction
export async function executeStep() {
  return apiRequest("/step", {
    method: "POST",
  });
}

// Run complete program
export async function runProgram(maxSteps = 1000) {
  return apiRequest("/run", {
    method: "POST",
    body: JSON.stringify({
      max_steps: maxSteps,
    }),
  });
}

// Halt program
export async function haltProgram() {
  return apiRequest("/halt", {
    method: "POST",
  });
}

// Reset CPU and memory
export async function resetCPU() {
  return apiRequest("/reset", {
    method: "POST",
  });
}

// Get execution history
export async function getExecutionHistory() {
  return apiRequest("/history");
}

// Read memory
export async function getMemory(start = "2000H", count = 16) {
  const params = new URLSearchParams({
    start,
    count: String(count),
  });

  return apiRequest(`/memory?${params}`);
}

// Check backend health
export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("8085 backend is not reachable.");
  }

  return response.json();
}

export async function writeMemory(address, value) {
  return apiRequest("/memory/write", {
    method: "POST",
    body: JSON.stringify({
      address,
      value,
    }),
  });
}
