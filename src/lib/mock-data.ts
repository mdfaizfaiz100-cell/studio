export const providers = [
  {
    id: '1',
    name: 'Dr. Evelyn Reed',
    specialty: 'Cardiology',
    bio: 'Dr. Reed is a board-certified cardiologist with over 15 years of experience in treating heart conditions.',
    imageId: 'provider-1',
    contact: '555-0101',
  },
  {
    id: '2',
    name: 'Dr. Samuel Chen',
    specialty: 'Dermatology',
    bio: 'Specializing in skin health, Dr. Chen helps patients with a wide range of dermatological issues.',
    imageId: 'provider-2',
    contact: '555-0102',
  },
  {
    id: '3',
    name: 'Dr. Maria Garcia',
    specialty: 'Pediatrics',
    bio: 'With a passion for children\'s health, Dr. Garcia provides comprehensive care for infants, children, and adolescents.',
    imageId: 'provider-3',
    contact: '555-0103',
  },
  {
    id: '4',
    name: 'Dr. Ben Carter',
    specialty: 'General Practice',
    bio: 'Dr. Carter is a family medicine physician offering primary care services to patients of all ages.',
    imageId: 'provider-4',
    contact: '555-0104',
  },
];

export const healthRecords = {
  allergies: ['Pollen', 'Peanuts'],
  medications: [
    { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily' },
    { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily' },
  ],
  conditions: ['Hypertension', 'Type 2 Diabetes'],
  immunizations: [
    { name: 'Influenza', date: '2023-10-15' },
    { name: 'COVID-19 Bivalent Booster', date: '2023-09-20' },
  ]
};

export const reminders = [
  { id: '1', type: 'appointment', title: 'Cardiology Check-up with Dr. Reed', datetime: '2024-08-15T10:00:00Z' },
  { id: '2', type: 'medication', title: 'Take Lisinopril', datetime: '2024-08-10T08:00:00Z' },
  { id: '3', type: 'medication', title: 'Take Metformin', datetime: '2024-08-10T20:00:00Z' },
  { id: '4', type: 'appointment', title: 'Dermatology Follow-up with Dr. Chen', datetime: '2024-08-22T14:30:00Z' },
];
