const agency1 = require("../assets/images/agency1.png");
const agency2 = require("../assets/images/agency2.png");
const agency3 = require("../assets/images/agency3.png");

export const CITY_DESTINATIONS = {
  Karachi: ["Lahore", "Hyderabad", "Multan", "Islamabad"],
  Lahore: ["Karachi", "Islamabad", "Multan", "Faisalabad"],
  Islamabad: ["Lahore", "Karachi", "Peshawar", "Murree"],
  Peshawar: ["Islamabad", "Lahore", "Karachi"],
  Multan: ["Lahore", "Karachi", "Faisalabad"],
  Hyderabad: ["Karachi", "Lahore", "Multan"],
  Faisalabad: ["Lahore", "Multan", "Karachi"],
};

export const DEFAULT_CITY = "Karachi";

export function getJourneyOptionsForCity(city) {
  const fromCity = CITY_DESTINATIONS[city] ? city : DEFAULT_CITY;
  const destinations = CITY_DESTINATIONS[fromCity];

  return destinations.map((to, index) => ({
    id: String(index + 1),
    label: `${fromCity} → ${to}`,
    from: fromCity,
    to,
  }));
}

export const NEARBY_AGENCIES = [
  { id: "1", name: "SkyLine Express", city: "Lahore", image: agency1 },
  { id: "2", name: "City Connect", city: "Islamabad", image: agency2 },
  { id: "3", name: "Metro Transit", city: "Hyderabad", image: agency3 },
];

export const POPULAR_AGENCIES = [
  { id: "4", name: "Green Wheels", city: "Multan", image: agency1 },
  { id: "5", name: "Swift Journey", city: "Faisalabad", image: agency2 },
  { id: "6", name: "Urban Move", city: "Peshawar", image: agency3 },
];

export const ALL_AGENCIES = [...NEARBY_AGENCIES, ...POPULAR_AGENCIES];

export const KNOWN_CITIES = Object.keys(CITY_DESTINATIONS);

export function getAgencyById(id) {
  return ALL_AGENCIES.find((agency) => agency.id === id) ?? null;
}
