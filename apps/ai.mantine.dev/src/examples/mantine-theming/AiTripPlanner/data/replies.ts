import { flightOptions, hotelOptions } from './mock';
import type { Attachment, ToolResult } from './types';

export interface CannedReply {
  content: string;
  tool?: ToolResult;
}

/** Picks a canned answer for a prompt, so the demo answers something relevant. */
export function getReply(prompt: string, attachments: Attachment[]): CannedReply {
  const text = prompt.toLowerCase();

  if (/flight|fly|plane/.test(text)) {
    return {
      content:
        'I checked the same morning again. Fares moved a little since the last search, here are the best three:',
      tool: { kind: 'flights', items: flightOptions },
    };
  }

  if (/hotel|stay|sleep|room/.test(text)) {
    return {
      content: 'Here are the places I would book, all walkable to Chiado and under €170 a night:',
      tool: { kind: 'hotels', items: hotelOptions, nights: 4 },
    };
  }

  if (attachments.length > 0) {
    const names = attachments.map((file) => file.name).join(', ');
    return {
      content: `Thanks, I've got **${names}**. I'll keep it in mind for the plan.

If it's a booking confirmation, I can add the times to your itinerary. If it's a photo of a place, tell me what you liked about it and I'll find similar spots nearby.`,
    };
  }

  if (/rain|weather|wet/.test(text)) {
    return {
      content: `Late May is usually dry in Lisbon, but here's a plan B for a grey day:

- **Museu Nacional do Azulejo**: five centuries of painted tiles, in a convent with a gilded chapel
- **Gulbenkian Museum**: a small, excellent collection and a garden for when the rain stops
- **Time Out Market**: lunch under one roof, then the covered arcades of Rua Augusta

You can swap any outdoor afternoon for one of these by dragging it in the itinerary.`,
    };
  }

  if (/food|eat|restaurant|dinner|lunch/.test(text)) {
    return {
      content: `Here's where I'd eat, all close to Chiado:

| Place | What to order | Price for two |
| --- | --- | --- |
| Cervejaria Ramiro | Garlic prawns, steak sandwich to finish | €70–90 |
| A Cevicheria | Ceviche, pisco sour | €60–80 |
| Manteigaria | Pastel de nata, still warm | €4 |

Ramiro doesn't take reservations: go at 18:30 or expect a queue. For more ideas, the [Time Out Lisbon guide](https://www.timeout.com/lisbon/restaurants) is kept up to date.`,
    };
  }

  return {
    content: `Good question. Here's what I'd suggest for your Lisbon trip:

1. **Get a Viva Viagem card** at the airport metro station and load it with 24-hour passes for the days you'll use trams
2. **Keep the mornings for the hills**: Alfama and Graça are cooler and quieter before 11:00
3. **Leave one evening open**, Lisbon is best when you wander into a *tasca* you didn't plan

Want me to add any of this to the itinerary, or look at something specific like restaurants, a rainy-day plan or getting to Sintra?`,
  };
}
