const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

const TIMEZONE_OFFSET = '+05:30';
const SLOT_TEMPLATE = [
  { startHour: 6, startMinute: 0, durationMinutes: 120 },
  { startHour: 12, startMinute: 30, durationMinutes: 120 },
  { startHour: 18, startMinute: 0, durationMinutes: 120 },
];

const districts = [
  'Colombo',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Matale',
  'Nuwara Eliya',
  'Galle',
  'Matara',
  'Hambantota',
  'Jaffna',
  'Kilinochchi',
  'Mannar',
  'Vavuniya',
  'Mullaitivu',
  'Batticaloa',
  'Ampara',
  'Trincomalee',
  'Kurunegala',
  'Puttalam',
  'Anuradhapura',
  'Polonnaruwa',
  'Badulla',
  'Monaragala',
  'Ratnapura',
  'Kegalle',
];

const areas = {
  Colombo: ['Nugegoda', 'Maharagama', 'Dehiwala', 'Borella', 'Kotte', 'Rajagiriya', 'Mount Lavinia'],
  Gampaha: ['Negombo', 'Wattala', 'Ragama', 'Ja-Ela', 'Kelaniya', 'Mabole'],
  Kalutara: ['Panadura', 'Horana', 'Kalutara', 'Beruwala', 'Bandaragama'],
  Kandy: ['Kandy City', 'Peradeniya', 'Katugastota', 'Gampola', 'Akuregoda'],
  Matale: ['Matale Town', 'Dambulla', 'Rattota', 'Laggala'],
  'Nuwara Eliya': ['Nuwara Eliya Town', 'Hatton', 'Nallathanniya', 'Welimada'],
  Galle: ['Galle City', 'Hikkaduwa', 'Ambalangoda', 'Baddegama'],
  Matara: ['Matara City', 'Weligama', 'Akuressa', 'Dikwella'],
  Hambantota: ['Hambantota Town', 'Tangalle', 'Beliatta', 'Tissamaharama'],
  Jaffna: ['Jaffna Town', 'Chavakachcheri', 'Point Pedro', 'Kankesanthurai'],
  Kilinochchi: ['Kilinochchi Town', 'Paranthan', 'Pallai'],
  Mannar: ['Mannar Town', 'Nanattan', 'Pesalai'],
  Vavuniya: ['Vavuniya Town', 'Omanthai', 'Cheddikulam'],
  Mullaitivu: ['Mullaitivu Town', 'Puthukkudiyiruppu', 'Oddusuddan'],
  Batticaloa: ['Batticaloa Town', 'Eravur', 'Kattankudy', 'Kaluwanchikudy'],
  Ampara: ['Ampara Town', 'Kalmunai', 'Akkaraipattu', 'Samanthurai'],
  Trincomalee: ['Trincomalee Town', 'Kinniya', 'Muttur', 'Nilaveli'],
  Kurunegala: ['Kurunegala Town', 'Kuliyapitiya', 'Wariyapola', 'Narammala'],
  Puttalam: ['Puttalam Town', 'Chilaw', 'Wennappuwa', 'Anamaduwa'],
  Anuradhapura: ['Anuradhapura Town', 'Kekirawa', 'Mihintale', 'Thalawa'],
  Polonnaruwa: ['Polonnaruwa Town', 'Hingurakgoda', 'Medirigiriya'],
  Badulla: ['Badulla Town', 'Bandarawela', 'Ella', 'Haputale'],
  Monaragala: ['Monaragala Town', 'Wellawaya', 'Bibile', 'Kataragama'],
  Ratnapura: ['Ratnapura Town', 'Balangoda', 'Embilipitiya', 'Pelmadulla'],
  Kegalle: ['Kegalle Town', 'Mawanella', 'Rambukkana', 'Warakapola'],
};

function formatDateTime(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${TIMEZONE_OFFSET}`;
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function createUpcomingSchedule(daysAhead = 14) {
  const schedule = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let dayOffset = 1; dayOffset <= daysAhead; dayOffset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + dayOffset);

    districts.forEach((district, districtIndex) => {
      const districtAreas = areas[district] || [];

      districtAreas.forEach((area, areaIndex) => {
        const slot = SLOT_TEMPLATE[(districtIndex + areaIndex + dayOffset) % SLOT_TEMPLATE.length];
        const start = new Date(date);
        start.setHours(slot.startHour, slot.startMinute, 0, 0);
        const end = addMinutes(start, slot.durationMinutes);

        schedule.push({
          area,
          district,
          group: String.fromCharCode(65 + ((districtIndex + areaIndex) % 4)),
          start_time: formatDateTime(start),
          end_time: formatDateTime(end),
        });
      });
    });
  }

  return schedule;
}

const scheduleData = {
  districts,
  areas,
  schedule: createUpcomingSchedule(),
};

app.get('/districts', (req, res) => {
  res.json(scheduleData.districts);
});

app.get('/areas', (req, res) => {
  const { district } = req.query;
  res.json(scheduleData.areas[district] || []);
});

app.get('/schedule', (req, res) => {
  const { district, area } = req.query;
  const cuts = scheduleData.schedule.filter((s) => {
    const matchesDistrict = district ? s.district === district : true;
    const matchesArea = area ? s.area === area : true;

    return matchesDistrict && matchesArea;
  });

  res.json({ power_cuts: cuts });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));