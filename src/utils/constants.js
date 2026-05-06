const DEPARTMENTS = [
  'Computer Engineering',
  'Information Technology',
  'Electronics and Telecommunication',
  'Electronics and Computer Science',
  'Mechanical Engineering',
  'Civil Engineering',
  'CSE (Cyber Security)',
  'MME',
  'AIML',
  'AIDS',
  'IoT',
];

const YEAR_OPTIONS = ['FE', 'SE', 'TE', 'BE'];

const CLUBS = [
  { name: 'CSI TCET', department: 'Computer Engineering' },
  { name: 'ACM TCET', department: 'Information Technology' },
  { name: 'IEEE', department: 'Electronics and Telecommunication' },
  { name: 'IETE', department: 'Electronics and Computer Science' },
  { name: 'ASME TCET', department: 'Mechanical Engineering' },
  { name: 'SAE TCET', department: 'Mechanical Engineering' },
  { name: 'ISHRAE TCET', department: 'Mechanical Engineering' },
  { name: 'ASCE', department: 'Civil Engineering' },
  { name: 'OWASP', department: 'CSE (Cyber Security)' },
  { name: 'TRS', department: 'MME' },
  { name: 'ACM SIGAI', department: 'AIML' },
  { name: 'S4DS', department: 'AIDS' },
  { name: 'IEI', department: 'IoT' },
];

// 4 hours = 1 AICTE point
// 4 years target: 400 hours = 100 points
const AICTE = {
  HOURS_PER_POINT: 4,
  TARGET_HOURS: 400,
  TARGET_POINTS: 100,
  calculatePoints: (hours) => Math.floor(hours / 4),
};

module.exports = { DEPARTMENTS, CLUBS, YEAR_OPTIONS, AICTE };
