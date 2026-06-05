export interface VocabWord {
  word: string;
  translation: string;
  category: string;
  scenarioId: string;
  example: string;
}

export const VOCAB_CATEGORIES = [
  "Transport",
  "Shopping",
  "Travel",
  "Food",
  "Everyday English",
  "Health",
];

export const scenarioVocabulary: VocabWord[] = [
  { word: "ticket", translation: "bilet", category: "Transport", scenarioId: "bus-ticket", example: "I'd like a ticket to the city centre, please." },
  { word: "I'd like", translation: "chciałbym/chciałabym", category: "Transport", scenarioId: "bus-ticket", example: "I'd like a return ticket, please." },
  { word: "excuse me", translation: "przepraszam", category: "Transport", scenarioId: "bus-stop", example: "Excuse me, which stop is the city centre?" },
  { word: "city centre", translation: "centrum miasta", category: "Transport", scenarioId: "bus-stop", example: "Does this bus go to the city centre?" },
  { word: "get off", translation: "wysiąść", category: "Transport", scenarioId: "bus-stop", example: "Where should I get off for the museum?" },
  { word: "train station", translation: "dworzec kolejowy", category: "Transport", scenarioId: "directions", example: "How do I get to the train station from here?" },
  { word: "how do I get to", translation: "jak dojść do", category: "Transport", scenarioId: "directions", example: "How do I get to the nearest bus stop?" },
  { word: "how much", translation: "ile kosztuje", category: "Shopping", scenarioId: "price-check", example: "Excuse me, how much is this jacket?" },
  { word: "do you have", translation: "czy macie", category: "Shopping", scenarioId: "ask-size", example: "Do you have this in a medium?" },
  { word: "in stock", translation: "na stanie", category: "Shopping", scenarioId: "ask-size", example: "Is this model still in stock?" },
  { word: "refund", translation: "zwrot pieniędzy", category: "Shopping", scenarioId: "return-item", example: "I'd like a refund — it stopped working after one day." },
  { word: "receipt", translation: "paragon", category: "Shopping", scenarioId: "return-item", example: "Here's my receipt from yesterday." },
  { word: "faulty", translation: "wadliwy", category: "Shopping", scenarioId: "return-item", example: "The item was faulty when I opened the box." },
  { word: "reservation", translation: "rezerwacja", category: "Travel", scenarioId: "hotel-checkin", example: "I have a reservation under the name Smith." },
  { word: "check in", translation: "zameldować się", category: "Travel", scenarioId: "hotel-checkin", example: "I'd like to check in, please." },
  { word: "missing", translation: "brakujący/zaginiony", category: "Travel", scenarioId: "airport-lost-luggage", example: "My bag is missing — it didn't arrive on the carousel." },
  { word: "luggage", translation: "bagaż", category: "Travel", scenarioId: "airport-lost-luggage", example: "My luggage wasn't on the flight." },
  { word: "flight number", translation: "numer lotu", category: "Travel", scenarioId: "airport-lost-luggage", example: "My flight number was LO 281 from Warsaw." },
  { word: "recommend", translation: "polecać", category: "Travel", scenarioId: "tourist-info", example: "Could you recommend something to see nearby?" },
  { word: "must-see", translation: "obowiązkowe do zobaczenia", category: "Travel", scenarioId: "tourist-info", example: "What's the must-see attraction in this city?" },
  { word: "pick up", translation: "odebrać/zabrać", category: "Travel", scenarioId: "taxi-booking", example: "Can you pick me up from the airport at 9?" },
  { word: "I'd like to order", translation: "chciałbym zamówić", category: "Food", scenarioId: "order-food", example: "I'd like to order the pasta, please." },
  { word: "bill", translation: "rachunek", category: "Food", scenarioId: "ask-bill", example: "Could we have the bill, please?" },
  { word: "check", translation: "rachunek (US)", category: "Food", scenarioId: "ask-bill", example: "Can I get the check when you have a moment?" },
  { word: "flat white", translation: "kawa z mlekiem", category: "Food", scenarioId: "order-coffee", example: "One flat white to go, please." },
  { word: "to go", translation: "na wynos", category: "Food", scenarioId: "order-coffee", example: "I'll have a large coffee to go." },
  { word: "allergic", translation: "uczulony", category: "Food", scenarioId: "food-allergy", example: "I'm allergic to nuts — is there any in this dish?" },
  { word: "contains", translation: "zawiera", category: "Food", scenarioId: "food-allergy", example: "Does the sauce contain gluten?" },
  { word: "isn't it", translation: "prawda/czyż nie", category: "Everyday English", scenarioId: "small-talk", example: "Lovely weather today, isn't it?" },
  { word: "I didn't catch that", translation: "nie dosłyszałem", category: "Everyday English", scenarioId: "dont-understand", example: "Sorry, I didn't catch that — could you repeat it?" },
  { word: "could you slow down", translation: "czy mógłbyś mówić wolniej", category: "Everyday English", scenarioId: "dont-understand", example: "Could you slow down a little? My English isn't perfect." },
  { word: "pardon", translation: "słucham/co?", category: "Everyday English", scenarioId: "ask-repeat", example: "Pardon? I didn't quite hear you." },
  { word: "couldn't hear", translation: "nie słyszałem", category: "Everyday English", scenarioId: "ask-repeat", example: "Sorry, I couldn't hear you — it's quite noisy here." },
  { word: "painkiller", translation: "środek przeciwbólowy", category: "Health", scenarioId: "pharmacy", example: "Do you have a painkiller for a headache?" },
  { word: "sore throat", translation: "ból gardła", category: "Health", scenarioId: "doctor-symptoms", example: "I've had a sore throat for two days." },
  { word: "fever", translation: "gorączka", category: "Health", scenarioId: "doctor-symptoms", example: "I have a fever and I feel very tired." },
  { word: "temperature", translation: "temperatura/gorączka", category: "Health", scenarioId: "doctor-symptoms", example: "My temperature has been 38 degrees since yesterday." },
  { word: "give me a hand", translation: "pomóż mi", category: "Everyday English", scenarioId: "ask-help", example: "Could you give me a hand with these bags?" },
];
