export interface Scenario {
  id: string;
  title: string;
  category: string;
  categoryIcon: string;
  level: "beginner" | "intermediate" | "advanced";
  situation: string;
  goal: string;
  pressure?: string;
  vocabularyHints: string[];
  exampleAnswers: {
    basic: string;
    natural: string;
    native: string;
  };
}

export const CATEGORIES = [
  { id: "transport", label: "Transport", icon: "navigation" },
  { id: "shopping", label: "Shopping", icon: "shopping-bag" },
  { id: "travel", label: "Travel", icon: "map" },
  { id: "food", label: "Food", icon: "coffee" },
  { id: "everyday-english", label: "Everyday English", icon: "message-circle" },
  { id: "health", label: "Health", icon: "heart" },
];

export const SCENARIOS: Scenario[] = [
  // TRANSPORT
  {
    id: "bus-ticket",
    title: "Buying a bus ticket",
    category: "transport",
    categoryIcon: "navigation",
    level: "beginner",
    situation: "Wsiadasz do autobusu. Kierowca czeka. Chcesz kupić bilet.",
    goal: "Buy a ticket from the driver",
    pressure: "People behind you are waiting",
    vocabularyHints: ["ticket", "please", "I'd like", "how much"],
    exampleAnswers: {
      basic: "I want ticket.",
      natural: "I'd like a ticket, please.",
      native: "Could I get a ticket, please?",
    },
  },
  {
    id: "bus-stop",
    title: "Asking which stop",
    category: "transport",
    categoryIcon: "navigation",
    level: "beginner",
    situation: "Jedziesz autobusem do centrum. Nie wiesz na którym przystanku wysiąść.",
    goal: "Ask the person next to you which stop is the city centre",
    pressure: "Bus is moving fast",
    vocabularyHints: ["excuse me", "city centre", "stop", "get off"],
    exampleAnswers: {
      basic: "Where city centre stop?",
      natural: "Excuse me, which stop is the city centre?",
      native: "Sorry to bother you — do you know which stop I need for the city centre?",
    },
  },
  {
    id: "directions",
    title: "Asking for directions",
    category: "transport",
    categoryIcon: "navigation",
    level: "intermediate",
    situation: "Jesteś na ulicy i szukasz dworca kolejowego. Zatrzymujesz przechodnia.",
    goal: "Ask a stranger how to get to the train station",
    pressure: "Your train leaves in 20 minutes",
    vocabularyHints: ["excuse me", "train station", "how do I get to", "is it far"],
    exampleAnswers: {
      basic: "Where is train station?",
      natural: "Excuse me, how do I get to the train station?",
      native: "Hi, sorry — could you point me to the train station? I'm a bit lost.",
    },
  },

  // SHOPPING
  {
    id: "price-check",
    title: "Asking the price",
    category: "shopping",
    categoryIcon: "shopping-bag",
    level: "beginner",
    situation: "Widzisz kurtkę w sklepie bez metki z ceną. Podchodzisz do sprzedawcy.",
    goal: "Ask how much the jacket costs",
    pressure: "Shop assistant is busy",
    vocabularyHints: ["how much", "this", "jacket", "excuse me"],
    exampleAnswers: {
      basic: "How much this jacket?",
      natural: "Excuse me, how much is this jacket?",
      native: "Hi, could you tell me how much this jacket is?",
    },
  },
  {
    id: "ask-size",
    title: "Asking for a size",
    category: "shopping",
    categoryIcon: "shopping-bag",
    level: "beginner",
    situation: "Podoba Ci się t-shirt ale nie ma Twojego rozmiaru na wieszaku.",
    goal: "Ask if they have the t-shirt in your size (medium)",
    pressure: "Sale ends today",
    vocabularyHints: ["do you have", "size", "medium", "in stock"],
    exampleAnswers: {
      basic: "You have medium?",
      natural: "Do you have this in a medium?",
      native: "Do you happen to have this in a medium? I can't find it on the rack.",
    },
  },
  {
    id: "return-item",
    title: "Returning an item",
    category: "shopping",
    categoryIcon: "shopping-bag",
    level: "intermediate",
    situation: "Kupiłeś słuchawki wczoraj i nie działają. Wracasz do sklepu z paragonem.",
    goal: "Explain the problem and ask for a refund",
    pressure: "Long queue behind you",
    vocabularyHints: ["return", "refund", "broken", "receipt", "bought yesterday"],
    exampleAnswers: {
      basic: "This broken. I want money back.",
      natural: "I'd like to return these headphones. I bought them yesterday and they don't work.",
      native: "Hi, I bought these yesterday and they seem to be faulty. Could I get a refund?",
    },
  },

  // TRAVEL
  {
    id: "hotel-checkin",
    title: "Hotel check-in",
    category: "travel",
    categoryIcon: "map",
    level: "beginner",
    situation: "Przyjechałeś do hotelu. Stoisz przy recepcji z walizką.",
    goal: "Tell the receptionist you have a reservation under your name",
    pressure: "Receptionist is waiting",
    vocabularyHints: ["reservation", "booking", "name", "check in"],
    exampleAnswers: {
      basic: "I have reservation.",
      natural: "Hi, I have a reservation under my name.",
      native: "Hi there, I should have a booking — it's under [your name].",
    },
  },
  {
    id: "airport-lost-luggage",
    title: "Lost luggage at airport",
    category: "travel",
    categoryIcon: "map",
    level: "intermediate",
    situation: "Wylądowałeś i czekasz przy taśmie. Twoja walizka nie dotarła.",
    goal: "Report your missing luggage at the lost baggage desk",
    pressure: "Last flight of the day, you need your suitcase",
    vocabularyHints: ["missing", "suitcase", "flight number", "claim", "luggage"],
    exampleAnswers: {
      basic: "My bag not here.",
      natural: "Excuse me, my suitcase didn't arrive. What should I do?",
      native: "Hi, my luggage didn't come through — my flight was from Warsaw. Can I file a missing bag report?",
    },
  },
  {
    id: "tourist-info",
    title: "Asking for tourist info",
    category: "travel",
    categoryIcon: "map",
    level: "intermediate",
    situation: "Jesteś w nowym mieście i chcesz zobaczyć najciekawsze miejsca. Pytasz w biurze turystycznym.",
    goal: "Ask what the must-see attractions are in the city",
    pressure: "You only have one day",
    vocabularyHints: ["recommend", "must-see", "attractions", "one day", "worth visiting"],
    exampleAnswers: {
      basic: "What see in city?",
      natural: "What would you recommend seeing in the city? I only have one day.",
      native: "I've only got a day here — what are the absolute must-sees?",
    },
  },
  {
    id: "taxi-booking",
    title: "Booking a taxi",
    category: "travel",
    categoryIcon: "map",
    level: "beginner",
    situation: "Dzwonisz do taksówki. Chcesz dostać się na lotnisko za godzinę.",
    goal: "Book a taxi to the airport for one hour from now",
    pressure: "Your flight is in 3 hours",
    vocabularyHints: ["taxi", "airport", "in one hour", "book", "pick up"],
    exampleAnswers: {
      basic: "I need taxi to airport.",
      natural: "I'd like to book a taxi to the airport in about an hour.",
      native: "Hi, could I book a taxi to the airport? I'd need it in about an hour.",
    },
  },

  // FOOD
  {
    id: "order-food",
    title: "Ordering food",
    category: "food",
    categoryIcon: "coffee",
    level: "beginner",
    situation: "Siedzisz w restauracji. Kelner podchodzi do Twojego stolika.",
    goal: "Order a burger and a glass of water",
    pressure: "Waiter is in a rush",
    vocabularyHints: ["I'd like", "burger", "glass of water", "please", "order"],
    exampleAnswers: {
      basic: "I want burger and water.",
      natural: "I'd like a burger and a glass of water, please.",
      native: "Could I get a burger and some water, please?",
    },
  },
  {
    id: "ask-bill",
    title: "Asking for the bill",
    category: "food",
    categoryIcon: "coffee",
    level: "beginner",
    situation: "Skończyłeś jeść. Chcesz zapłacić i wyjść.",
    goal: "Ask the waiter for the bill",
    pressure: "You're in a hurry",
    vocabularyHints: ["bill", "check", "please", "could I get"],
    exampleAnswers: {
      basic: "Bill please.",
      natural: "Could I have the bill, please?",
      native: "Could we get the check whenever you get a chance?",
    },
  },
  {
    id: "order-coffee",
    title: "Ordering coffee",
    category: "food",
    categoryIcon: "coffee",
    level: "beginner",
    situation: "Wchodzisz do kawiarni. Chcesz zamówić kawę z mlekiem.",
    goal: "Order a coffee with milk",
    pressure: "Queue behind you",
    vocabularyHints: ["latte", "flat white", "coffee", "milk", "to go"],
    exampleAnswers: {
      basic: "Coffee with milk.",
      natural: "I'd like a coffee with milk, please.",
      native: "Can I get a flat white, please? To go.",
    },
  },
  {
    id: "food-allergy",
    title: "Explaining a food allergy",
    category: "food",
    categoryIcon: "coffee",
    level: "intermediate",
    situation: "Jesteś w restauracji i masz alergię na orzechy. Pytasz kelnera o danie.",
    goal: "Tell the waiter you're allergic to nuts and ask if the dish contains them",
    pressure: "You can have a serious reaction",
    vocabularyHints: ["allergic", "nuts", "contains", "safe", "ingredients"],
    exampleAnswers: {
      basic: "I allergic nuts. Has nuts?",
      natural: "I'm allergic to nuts. Does this dish contain any?",
      native: "Sorry — I have a nut allergy. Could you check if there are any nuts in this?",
    },
  },

  // EVERYDAY ENGLISH
  {
    id: "small-talk",
    title: "Small talk with a neighbour",
    category: "everyday-english",
    categoryIcon: "message-circle",
    level: "beginner",
    situation: "Spotykasz sąsiada na klatce schodowej. Komentuje on pogodę.",
    goal: "Respond naturally to small talk about the weather",
    pressure: "Awkward silence if you say nothing",
    vocabularyHints: ["lovely", "awful", "weather", "isn't it", "yeah"],
    exampleAnswers: {
      basic: "Yes, weather nice.",
      natural: "Yeah, it's lovely today, isn't it?",
      native: "Right? Finally some sunshine — about time!",
    },
  },
  {
    id: "dont-understand",
    title: "Saying you don't understand",
    category: "everyday-english",
    categoryIcon: "message-circle",
    level: "beginner",
    situation: "Ktoś mówi do Ciebie szybko po angielsku i nie rozumiesz.",
    goal: "Politely say you didn't understand and ask them to repeat slowly",
    pressure: "Person looks impatient",
    vocabularyHints: ["sorry", "understand", "slowly", "repeat", "again"],
    exampleAnswers: {
      basic: "Sorry, not understand. Again?",
      natural: "Sorry, I didn't catch that. Could you say it again slowly?",
      native: "I'm sorry, could you slow down a bit? My English isn't perfect.",
    },
  },
  {
    id: "ask-repeat",
    title: "Asking someone to repeat",
    category: "everyday-english",
    categoryIcon: "message-circle",
    level: "beginner",
    situation: "Na głośnej ulicy ktoś pyta Cię o coś ale nie słyszysz.",
    goal: "Ask the person to repeat what they said",
    pressure: "Loud street noise",
    vocabularyHints: ["pardon", "sorry", "repeat", "couldn't hear"],
    exampleAnswers: {
      basic: "Sorry? Repeat?",
      natural: "Sorry, I couldn't hear you. Could you repeat that?",
      native: "Sorry, it's quite loud here — could you say that again?",
    },
  },
  {
    id: "ask-help",
    title: "Asking a stranger for help",
    category: "everyday-english",
    categoryIcon: "message-circle",
    level: "beginner",
    situation: "Upuściłeś wszystkie zakupy na ulicy. Potrzebujesz pomocy.",
    goal: "Ask a passing stranger for help",
    pressure: "Things rolling everywhere",
    vocabularyHints: ["excuse me", "help", "could you", "dropped"],
    exampleAnswers: {
      basic: "Please help me!",
      natural: "Excuse me, could you help me for a second?",
      native: "Oh no — sorry, could you give me a hand? I've dropped everything!",
    },
  },

  // HEALTH
  {
    id: "pharmacy",
    title: "At the pharmacy",
    category: "health",
    categoryIcon: "heart",
    level: "intermediate",
    situation: "Masz ból głowy i idziesz do apteki po leki.",
    goal: "Ask the pharmacist for something for a headache",
    pressure: "Headache getting worse",
    vocabularyHints: ["headache", "painkiller", "something for", "recommend"],
    exampleAnswers: {
      basic: "I need medicine for head pain.",
      natural: "Could I get something for a headache, please?",
      native: "Hi, do you have anything for a headache? Something stronger than basic paracetamol?",
    },
  },
  {
    id: "doctor-symptoms",
    title: "Describing symptoms to a doctor",
    category: "health",
    categoryIcon: "heart",
    level: "intermediate",
    situation: "Jesteś u lekarza. Boli Cię gardło i masz gorączkę od dwóch dni.",
    goal: "Describe your symptoms clearly",
    pressure: "Doctor is busy and needs clear information",
    vocabularyHints: ["sore throat", "fever", "for two days", "temperature", "feel"],
    exampleAnswers: {
      basic: "I have pain throat and hot body.",
      natural: "I have a sore throat and a fever. It's been two days.",
      native: "I've had a sore throat and a temperature for about two days now — it's getting worse.",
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
