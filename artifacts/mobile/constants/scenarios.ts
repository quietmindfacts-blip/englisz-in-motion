export interface Scenario {
  id: string;
  category: string;
  categoryIcon: string;
  situation: string;
  prompt: string;
  hint?: string;
  levels: {
    beginner: string;
    intermediate: string;
    advanced: string;
  };
}

export const CATEGORIES = [
  { id: "transport", label: "Transport", icon: "navigation" },
  { id: "shopping", label: "Shopping", icon: "shopping-bag" },
  { id: "restaurant", label: "Restaurant", icon: "coffee" },
  { id: "directions", label: "Directions", icon: "map-pin" },
  { id: "smalltalk", label: "Small Talk", icon: "message-circle" },
  { id: "help", label: "Asking Help", icon: "help-circle" },
];

export const SCENARIOS: Scenario[] = [
  {
    id: "bus_ticket",
    category: "transport",
    categoryIcon: "navigation",
    situation: "At the bus stop",
    prompt: "You want to buy a bus ticket to the city center.",
    hint: "Try: 'One ticket to...'",
    levels: {
      beginner: "Buy a bus ticket to the city center",
      intermediate: "Ask for a return bus ticket and find out the price",
      advanced: "Ask about the best route to the city center and any service disruptions today",
    },
  },
  {
    id: "ask_price",
    category: "shopping",
    categoryIcon: "shopping-bag",
    situation: "In a shop",
    prompt: "You want to know how much something costs.",
    hint: "Try: 'How much is...'",
    levels: {
      beginner: "Ask how much a jacket costs",
      intermediate: "Ask if there are any discounts and whether you can pay by card",
      advanced: "Negotiate a better price for an item you've seen cheaper elsewhere",
    },
  },
  {
    id: "restaurant_order",
    category: "restaurant",
    categoryIcon: "coffee",
    situation: "At a restaurant",
    prompt: "You want to order food and ask about the menu.",
    hint: "Try: 'I'd like to order...'",
    levels: {
      beginner: "Order a coffee and a sandwich",
      intermediate: "Ask what the daily special is and order something without an allergen",
      advanced: "Ask for a recommendation and explain your dietary preferences",
    },
  },
  {
    id: "ask_directions",
    category: "directions",
    categoryIcon: "map-pin",
    situation: "Lost in the city",
    prompt: "You need to find the nearest metro station.",
    hint: "Try: 'Excuse me, could you tell me...'",
    levels: {
      beginner: "Ask where the nearest metro is",
      intermediate: "Ask for directions to a specific street and confirm you understood",
      advanced: "Ask for the quickest walking route and alternative if it's too far",
    },
  },
  {
    id: "small_talk_weather",
    category: "smalltalk",
    categoryIcon: "message-circle",
    situation: "With a coworker",
    prompt: "Start a casual conversation about the weather.",
    hint: "Try: 'What a day, isn't it...'",
    levels: {
      beginner: "Say something about the weather today",
      intermediate: "Comment on the weather and ask if they have plans for the weekend",
      advanced: "Make a witty observation about English weather and transition to weekend plans",
    },
  },
  {
    id: "ask_for_help",
    category: "help",
    categoryIcon: "help-circle",
    situation: "At the airport",
    prompt: "You can't find your gate and need help.",
    hint: "Try: 'Excuse me, I'm looking for...'",
    levels: {
      beginner: "Ask where gate B12 is",
      intermediate: "Explain your flight is delayed and ask where to get assistance",
      advanced: "Report that your luggage is missing and ask about the claims procedure",
    },
  },
  {
    id: "hotel_checkin",
    category: "help",
    categoryIcon: "help-circle",
    situation: "Hotel reception",
    prompt: "You're checking into your hotel.",
    hint: "Try: 'I have a reservation...'",
    levels: {
      beginner: "Say you have a booking under your name",
      intermediate: "Check in and request a room on a higher floor away from the elevator",
      advanced: "Ask to upgrade your room and inquire about late checkout policy",
    },
  },
  {
    id: "pharmacy",
    category: "shopping",
    categoryIcon: "shopping-bag",
    situation: "At a pharmacy",
    prompt: "You need medicine for a headache.",
    hint: "Try: 'I'm looking for something for...'",
    levels: {
      beginner: "Ask for something for a headache",
      intermediate: "Describe your symptoms and ask for a recommendation",
      advanced: "Ask about possible interactions with another medication you're taking",
    },
  },
];

export function getScenariosForCategory(categoryId: string): Scenario[] {
  return SCENARIOS.filter((s) => s.category === categoryId);
}

export function getRandomScenarios(count: number): Scenario[] {
  const shuffled = [...SCENARIOS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getDailyScenario(): Scenario {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % SCENARIOS.length;
  return SCENARIOS[dayIndex] ?? SCENARIOS[0]!;
}
