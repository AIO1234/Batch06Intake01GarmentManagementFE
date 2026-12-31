// This small service keeps supplier data in the browser until the user clears it.
// It lets the Supplier Management and Supplier Report pages use the same records.
// Dummy Data
const STORAGE_KEY = "garment_suppliers";

const startingSuppliers = [
  {
    id: 1,
    code: "SUP-0001",
    name: "Lanka Fabrics (Pvt) Ltd",
    contactPerson: "D. Wijesinghe",
    phone: "011 234 5678",
    address: "Panadura, Colombo 11",
  },
  {
    id: 2,
    code: "SUP-0002",
    name: "Thread & Trim Co.",
    contactPerson: "A. Kumar",
    phone: "077 889 1100",
    address: "Ja-Ela",
  },
  {
    id: 3,
    code: "SUP-0003",
    name: "Button World",
    contactPerson: "E. Nazeer",
    phone: "071 300 2255",
    address: "Maradana, Colombo 10",
  },
  {
    id: 4,
    code: "SUP-0004",
    name: "ColourTex Dyes",
    contactPerson: "P. Gunasekara",
    phone: "076 410 7788",
    address: "Biyagama",
  },
];

export function getSuppliers() {
  const savedSuppliers = localStorage.getItem(STORAGE_KEY);

  if (!savedSuppliers) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(startingSuppliers));
    return [...startingSuppliers];
  }

  return JSON.parse(savedSuppliers);
}

export function saveSuppliers(suppliers) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(suppliers));
}
