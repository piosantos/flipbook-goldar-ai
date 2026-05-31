export const bloodTypes = ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"];

export const receiveMap = {
  "O−": ["O−"],
  "O+": ["O−", "O+"],
  "A−": ["O−", "A−"],
  "A+": ["O−", "O+", "A−", "A+"],
  "B−": ["O−", "B−"],
  "B+": ["O−", "O+", "B−", "B+"],
  "AB−": ["O−", "A−", "B−", "AB−"],
  "AB+": ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"]
};

export const bloodTypingPatterns = {
  "A+": { a: true, b: false, d: true },
  "A−": { a: true, b: false, d: false },
  "B+": { a: false, b: true, d: true },
  "B−": { a: false, b: true, d: false },
  "AB+": { a: true, b: true, d: true },
  "AB−": { a: true, b: true, d: false },
  "O+": { a: false, b: false, d: true },
  "O−": { a: false, b: false, d: false }
};
