export type DialogueTurnAI = { speaker: "AI"; text: string };
export type DialogueTurnUser = { speaker: "USER"; hint: string };
export type DialogueTurn = DialogueTurnAI | DialogueTurnUser;

export interface Dialogue {
  id: string;
  title: string;
  category: string;
  character: string;
  setting: string;
  turns: DialogueTurn[];
}

export const DIALOGUES: Dialogue[] = [
  {
    id: "hotel-checkin-dialogue",
    title: "Hotel Check-in",
    category: "Travel",
    character: "Hotel receptionist",
    setting: "You're checking into a hotel in London",
    turns: [
      { speaker: "AI", text: "Good evening! Welcome to The Grand Hotel. Do you have a reservation?" },
      { speaker: "USER", hint: "Say yes and give your name" },
      { speaker: "AI", text: "Perfect. And how many nights will you be staying with us?" },
      { speaker: "USER", hint: "Say 3 nights" },
      { speaker: "AI", text: "Wonderful. Would you prefer a room with a city view or a garden view?" },
      { speaker: "USER", hint: "Choose one and explain why" },
      { speaker: "AI", text: "Great choice! Breakfast is served from 7 to 10am in the restaurant. Do you have any questions?" },
      { speaker: "USER", hint: "Ask about the WiFi password" },
      { speaker: "AI", text: "The WiFi password is on your key card. Here you go — enjoy your stay!" },
      { speaker: "USER", hint: "Thank them and say goodbye politely" },
    ],
  },
  {
    id: "restaurant-dialogue",
    title: "At a Restaurant",
    category: "Food",
    character: "Waiter",
    setting: "You're at a restaurant in New York",
    turns: [
      { speaker: "AI", text: "Hi there! Welcome. Do you have a reservation, or is it just a walk-in?" },
      { speaker: "USER", hint: "Say you don't have a reservation but ask if there's a table for two" },
      { speaker: "AI", text: "Of course! Right this way. Can I start you off with something to drink?" },
      { speaker: "USER", hint: "Order two drinks" },
      { speaker: "AI", text: "Perfect. Are you ready to order, or do you need a few more minutes?" },
      { speaker: "USER", hint: "Ask for one more minute and ask what the special is today" },
      { speaker: "AI", text: "Today's special is grilled salmon with roasted vegetables — it's very popular. Can I take your order?" },
      { speaker: "USER", hint: "Order the special and one other dish from the menu" },
      { speaker: "AI", text: "Excellent choices! Is there anything else I can get you?" },
      { speaker: "USER", hint: "Ask for the bill when they're ready" },
    ],
  },
  {
    id: "shop-dialogue",
    title: "Clothes Shopping",
    category: "Shopping",
    character: "Shop assistant",
    setting: "You're in a clothes shop in London",
    turns: [
      { speaker: "AI", text: "Hi! Can I help you find anything today?" },
      { speaker: "USER", hint: "Say you're looking for a jacket for cold weather" },
      { speaker: "AI", text: "We have some great options! What size are you?" },
      { speaker: "USER", hint: "Tell them your size and ask to see some options" },
      { speaker: "AI", text: "Here are two styles — this one is waterproof, and this one is more stylish but lighter. Which do you prefer?" },
      { speaker: "USER", hint: "Choose one and ask if you can try it on" },
      { speaker: "AI", text: "Of course! The fitting rooms are just over there. How does it fit?" },
      { speaker: "USER", hint: "Say it fits well but ask if they have it in a different colour" },
      { speaker: "AI", text: "We have it in navy blue and dark green. Which would you like?" },
      { speaker: "USER", hint: "Choose a colour and ask how much it costs" },
    ],
  },
  {
    id: "doctor-dialogue",
    title: "At the Doctor",
    category: "Health",
    character: "Doctor",
    setting: "You're at a GP clinic in the UK",
    turns: [
      { speaker: "AI", text: "Good morning! Take a seat. So, what seems to be the problem today?" },
      { speaker: "USER", hint: "Describe your symptoms — sore throat and fever for 2 days" },
      { speaker: "AI", text: "I see. Have you taken anything for it so far?" },
      { speaker: "USER", hint: "Say you took paracetamol but it didn't help much" },
      { speaker: "AI", text: "Okay. Any other symptoms — cough, headache, difficulty swallowing?" },
      { speaker: "USER", hint: "Mention one or two additional symptoms" },
      { speaker: "AI", text: "Let me take a look. Can you open your mouth wide? Yes, your throat is quite inflamed. Are you allergic to any medication?" },
      { speaker: "USER", hint: "Say no allergies or mention one if you have it" },
      { speaker: "AI", text: "I'm going to prescribe you some antibiotics. Take them twice a day with food. Do you have any questions?" },
      { speaker: "USER", hint: "Ask how long until you feel better" },
    ],
  },
  {
    id: "airport-dialogue",
    title: "At the Airport",
    category: "Travel",
    character: "Check-in agent",
    setting: "You're checking in at Warsaw airport",
    turns: [
      { speaker: "AI", text: "Good morning! Can I see your passport and booking reference, please?" },
      { speaker: "USER", hint: "Hand over documents and confirm your destination" },
      { speaker: "AI", text: "Thank you. Are you checking any bags today?" },
      { speaker: "USER", hint: "Say yes, one suitcase, and ask about the weight limit" },
      { speaker: "AI", text: "The limit is 23kg. Your bag is 21kg — you're fine! Window or aisle seat?" },
      { speaker: "USER", hint: "Choose a seat preference and say why" },
      { speaker: "AI", text: "I've got you an aisle seat in row 14. Your gate is B22 and boarding starts at 10:40. Do you have any liquids in your carry-on?" },
      { speaker: "USER", hint: "Answer honestly and ask where security is" },
      { speaker: "AI", text: "Security is just past the departure hall on the left. Have a great flight!" },
      { speaker: "USER", hint: "Thank them and say a natural goodbye" },
    ],
  },
  {
    id: "taxi-dialogue",
    title: "Taking a Taxi",
    category: "Transport",
    character: "Taxi driver",
    setting: "You've just got in a taxi in a foreign city",
    turns: [
      { speaker: "AI", text: "Hi there! Where can I take you today?" },
      { speaker: "USER", hint: "Give the destination and ask how long it will take" },
      { speaker: "AI", text: "About 20 minutes depending on traffic. Is this your first time in the city?" },
      { speaker: "USER", hint: "Answer and ask for a recommendation — what to see" },
      { speaker: "AI", text: "You should definitely check out the old town — it's beautiful. Are you here for work or holiday?" },
      { speaker: "USER", hint: "Answer and ask what the weather is usually like here" },
      { speaker: "AI", text: "It's been a bit rainy this week but should clear up tomorrow. Here we are — that's 18 dollars." },
      { speaker: "USER", hint: "Ask if they accept card payment" },
      { speaker: "AI", text: "Yes, card is fine — just tap here. Do you need a receipt?" },
      { speaker: "USER", hint: "Respond and give a tip politely" },
    ],
  },
];
