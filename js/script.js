// Hamburger menu toggle
const hamburger = document.querySelector('.hamburger');
const nav = document.querySelector('header nav');
hamburger.addEventListener('click', () => {
  nav.classList.toggle('active');
});

// Scroll to booking section
function scrollToBooking() {
  document.querySelector('#booking').scrollIntoView({ behavior: 'smooth' });
}

// Elements
const dateInput = document.getElementById('booking-date');
const timeInput = document.getElementById('booking-time');
const nameInput = document.getElementById('booking-name');
const phoneInput = document.getElementById('booking-phone');
const serviceInput = document.getElementById('booking-service');
const form = document.querySelector('.booking-form');
const calendarGrid = document.getElementById('calendar-grid');

// Initialize bookings
let bookings = JSON.parse(localStorage.getItem('bookings')) || {};

// Allowed time slots
const timeSlots = ["08:00","12:00","15:00"];

// Set min date
dateInput.setAttribute('min', new Date().toISOString().split('T')[0]);

// Google Form settings
const GOOGLE_FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLSdYD1-pE7m8rsiCNprTAOhpI9kKW_Ua2LVHX68oPB9JEvl5tw/formResponse";
const ENTRY_IDS = {
  name: "entry.2071051294",
  phone: "entry.93126428",
  service:"entry.1440719697",
  date: "entry.194284015",
  time: "entry.1906545088"
};

// Generate calendar
function generateCalendar() {
  calendarGrid.innerHTML = '';
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) calendarGrid.appendChild(document.createElement('div'));

  for (let day = 1; day <= lastDate; day++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const dayDiv = document.createElement('div');
    dayDiv.classList.add('calendar-day');
    dayDiv.textContent = day;

    const bookedSlots = bookings[dateStr] || [];
    const remaining = timeSlots.length - bookedSlots.length;

    const span = document.createElement('span');
    span.textContent = `Slots left: ${remaining}`;
    dayDiv.appendChild(span);

    if (remaining <= 0 || new Date(dateStr) < today) dayDiv.classList.add('full');
    else dayDiv.addEventListener('click', () => {
      dateInput.value = dateStr;
      updateAvailableTimes(dateStr);
    });

    calendarGrid.appendChild(dayDiv);
  }
}

// Update time dropdown
function updateAvailableTimes(dateStr) {
  const bookedSlots = bookings[dateStr] || [];
  timeInput.innerHTML = '<option value="">Select a time</option>';
  timeSlots.forEach(slot => {
    if (!bookedSlots.includes(slot)) {
      const option = document.createElement('option');
      option.value = slot;
      option.textContent = slot;
      timeInput.appendChild(option);
    }
  });
}

generateCalendar();

// Handle form submit
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const service = serviceInput.value;
  const selectedDate = dateInput.value;
  const selectedTime = timeInput.value;

  if (!name || !phone || !service || !selectedDate || !selectedTime) {
    alert('Please fill all fields.');
    return;
  }

  if (!bookings[selectedDate]) bookings[selectedDate] = [];
  if (bookings[selectedDate].includes(selectedTime)) {
    alert('This time is already booked.');
    return;
  }

  bookings[selectedDate].push(selectedTime);
  localStorage.setItem('bookings', JSON.stringify(bookings));
  generateCalendar();

  // Submit to Google Form
  const formData = new URLSearchParams();
  formData.append(ENTRY_IDS.name, name);
  formData.append(ENTRY_IDS.phone, phone);
  formData.append(ENTRY_IDS.service, service);
  formData.append(ENTRY_IDS.date, selectedDate);
  formData.append(ENTRY_IDS.time, selectedTime);

  fetch(GOOGLE_FORM_ACTION, { method: 'POST', body: formData, mode: 'no-cors' })
    .then(() => alert(`Your appointment is confirmed on ${selectedDate} at ${selectedTime}!`))
    .catch(() => alert('There was an error submitting your booking.'));

  form.reset();
});
