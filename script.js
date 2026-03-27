// Firebase configuration - REPLACE WITH YOUR CONFIG
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com/",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// DOM Elements
const fireStatusEl = document.getElementById('fireStatus');
const pumpStatusEl = document.getElementById('pumpStatus');
const buzzerStatusEl = document.getElementById('buzzerStatus');
const flameValueEl = document.getElementById('flameValue');
const lastDetectedEl = document.getElementById('lastDetected');
const alertMessageEl = document.getElementById('alertMessage');

// Function to update status element
function updateStatus(element, value, statuses) {
  const statusSpan = element.querySelector('.status');
  statusSpan.textContent = value.toUpperCase();
  
  // Remove existing status classes
  statusSpan.className = 'status';
  
  // Add appropriate class based on value
  if (statuses[value]) {
    statusSpan.classList.add(statuses[value]);
  }
  
  // Trigger animation
  statusSpan.style.animation = 'none';
  setTimeout(() => {
    statusSpan.style.animation = '';
  }, 10);
}

// Function to format timestamp
function formatTimestamp(timestamp) {
  if (!timestamp || timestamp === 'Never') return 'Never';
  const date = new Date(timestamp);
  return date.toLocaleString();
}

// Function to update alert message
function updateAlert(isFireDetected) {
  alertMessageEl.textContent = isFireDetected ? '🔥 FIRE DETECTED' : '✅ Area Safe';
  alertMessageEl.className = 'alert-message ' + (isFireDetected ? 'alert-fire' : 'alert-safe');
  
  if (isFireDetected) {
    // Alert popup/sound (optional enhancement)
    if (Notification.permission === 'granted') {
      new Notification('Fire Detected!', { body: 'Fire detected in monitored area!', icon: '🔥' });
    }
  }
}

// Listen for real-time data changes
database.ref('fireStatus').on('value', (snapshot) => {
  const value = snapshot.val();
  updateStatus(fireStatusEl, value || 'NO', { 'YES': 'danger', 'NO': 'safe' });
  updateAlert(value === 'YES');
});

database.ref('pumpStatus').on('value', (snapshot) => {
  const value = snapshot.val();
  updateStatus(pumpStatusEl, value || 'OFF', { 'ON': 'on', 'OFF': 'off' });
});

database.ref('buzzer').on('value', (snapshot) => {
  const value = snapshot.val();
  updateStatus(buzzerStatusEl, value || 'INACTIVE', { 'ACTIVE': 'active', 'INACTIVE': 'inactive' });
});

database.ref('flameValue').on('value', (snapshot) => {
  const value = snapshot.val() || 0;
  flameValueEl.textContent = value;
  
  // Color flame value based on threshold
  flameValueEl.style.color = value > 500 ? '#f44336' : '#2196F3';
});

database.ref('lastDetected').on('value', (snapshot) => {
  const value = snapshot.val();
  lastDetectedEl.textContent = formatTimestamp(value);
});

// Request notification permission for fire alerts (optional)
if (Notification.permission === 'default') {
  Notification.requestPermission();
}

// Initial load
document.addEventListener('DOMContentLoaded', () => {
  console.log('IoT Fire Dashboard loaded. Replace Firebase config to connect!');
});

