// Each row has one observation per level, from mild to unhinged.
const bank = {
  heat: [
    ['A lovely day to develop a favorite floor tile.', 'Your deodorant just put in its two weeks.', 'Congratulations. You live inside an air fryer with zoning laws.'],
    ['Perhaps the walk can be an email.', 'The shade has a waiting list and you’re underdressed.', 'The sun has preheated the entire postcode. Please rotate halfway through.'],
    ['Your ice cubes seem unusually keen to leave.', 'You took three steps and now your shirt has a map of the world on it.', 'A stick of butter just overtook you on the pavement. It was liquid.'],
  ],
  rain: [
    ['The laundry has requested an indoor venue.', 'The sky has made its lack of emotional regulation everyone’s problem.', 'The clouds have filed for divorce and you’re getting custody of the water.'],
    ['Perhaps save the suede for a less aquatic occasion.', 'White trainers today? I admire your commitment to consequences.', 'The bus stop is now a ferry terminal. Exact change only.'],
    ['Your umbrella would appreciate being invited this time.', 'You’re one passing bus away from a full rinse cycle.', 'The ducks have taken over urban planning. Every road is a canal.'],
  ],
  haze: [
    ['The air feels like it could use a towel.', 'This air has the texture of a plastic bag full of soup.', 'The sky is marinating you. It has a recipe and everything.'],
    ['Your glasses may need a moment to adjust.', 'Your hair has declined to participate in the shape you chose.', 'The air has achieved custody of your curls. Visitation is seasonal.'],
    ['Freshly ironed clothes seem a touch optimistic.', 'You showered for this? The air is wearing you like a damp sock.', 'The atmosphere has a chew time. Please finish your first breath before taking another.'],
  ],
  cold: [
    ['A fine opportunity to wear the entire wardrobe.', 'The air is charging a fee for exposed skin today.', 'Open the door and immediately become an exhibit in the frozen foods aisle.'],
    ['Your gloves might like to meet each other again.', 'That little jacket is a decorative napkin with sleeves.', 'Your fingers have unionized. Negotiations begin inside a mitten.'],
    ['The kettle may be your most reliable colleague.', 'You spent longer getting dressed than you’ll last outside.', 'Your teeth are broadcasting a distress call in Morse code.'],
  ],
  wind: [
    ['Today’s breeze has a few unsolicited suggestions.', 'The wind has personal objections to your hair and your walking route.', 'Secure your belongings. The sky has started repossessing patio furniture.'],
    ['Your hat might enjoy a chin strap.', 'The wind just gave you a middle part from behind.', 'A bin lid has reached cruising altitude. The captain has switched on the seat belt sign.'],
    ['Perhaps take the scenic route downwind.', 'Congratulations on your new commute. It’s uphill in every direction.', 'The local pigeons are flying backwards and still making better time than you.'],
  ],
  clear: [
    ['Quite pleasant. Suspicious, given the usual standard.', 'A beautiful day. The sky must need a favor.', 'The atmosphere has performed one competent shift. Alert the press.'],
    ['A small setback for your plans to cancel.', 'The weather has an alibi. Explain the state of your day.', 'Emergency meeting. We’ve lost our last credible excuse for staying on the sofa.'],
    ['Your walking shoes may finally see some pavement.', 'Even the sky managed to get its life together today.', 'The clouds have left you unsupervised. Try a park before management notices.'],
  ],
  storm: [
    ['An indoor agenda would be rather sensible.', 'The sky brought percussion. Your outdoor plans have been cancelled.', 'The sky is throwing furniture down a stairwell. Take shelter indoors.'],
    ['The picnic can wait for quieter weather.', 'Thunder is the universe declining your calendar invite.', 'The atmosphere has plugged in a stadium amp. Stay inside for the sound check.'],
  ],
  muggyHeat: [
    ['It’s a two-shirt sort of day.', 'The humidity has turned your commute into a steam facial with traffic.', 'The city is a bamboo steamer and you are the last dumpling.'],
    ['Even the shade feels a little sticky.', 'You’ve paid rent to live inside someone’s breath.', 'Hot soup is now a weather system. The croutons are us.'],
  ],
  sun: [
    ['Your shadow would prefer a longer lunch break.', 'The UV index is doing numbers your savings account can only dream of.', 'The sun has selected the grill setting. Cover your ears. Literally.'],
    ['A brim would be a thoughtful gesture.', 'Your sunglasses are carrying this entire operation.', 'The sky has aimed a magnifying glass at your parting. Deploy the hat.'],
  ],
  sideways: [
    ['The rain may be arriving through a side entrance.', 'Your umbrella is about to discover its second career as a satellite dish.', 'Horizontal rain. The sky just installed a pressure washer at face height.'],
  ],
  hotNight: [
    ['It seems the heat missed the memo about bedtime.', 'The sun clocked out and left the oven on.', 'Your pillow has two hot sides. The night shift at the volcano sends its regards.'],
  ],
  noonHeat: [
    ['Midday seems an ambitious time to test the pavement.', 'You scheduled an errand for peak rotisserie hour. Excellent work.', 'The lunch special is you, slow-roasted at the pedestrian crossing.'],
  ],
  morningRain: [
    ['Perhaps give the morning paper a raincoat.', 'Your commute comes with a complimentary pre-wash.', 'Breakfast is served. The sky has poured a whole ocean into your cereal.'],
  ],
  night: [
    ['Checking the weather at this hour is impressively thorough.', 'You’re awake negotiating with the atmosphere. How’s that sleep schedule?', 'The moon has reported you for loitering in the forecast.'],
    ['The forecast will still be here after a little sleep.', 'Even the sun has logged off. Take the hint.', 'Breaking news from the night desk. Somebody has misplaced their bedtime.'],
  ],
  morning: [
    ['An early start. Let’s see how long the enthusiasm lasts.', 'You checked the weather before your messages. Sensible given your friends.', 'The birds have assembled a dawn committee to judge your outfit.'],
    ['A rather ambitious hour to be making plans.', 'Morning already, and the sky gets first say in what you wear.', 'The breakfast forecast is in. Your alarm clock is an accomplice.'],
  ],
  midday: [
    ['Perhaps give lunch the deciding vote.', 'It’s the middle of the day and you’re consulting a website about going outside.', 'The lunch rush has reached the troposphere. Your sandwich demands a briefing.'],
    ['A midday weather inspection. Very official.', 'You’ve mistaken a lunch break for an expedition planning session.', 'The noon bulletin has interrupted your meal to question your footwear.'],
  ],
  evening: [
    ['There’s still time to reconsider the evening itinerary.', 'You’re checking the forecast for an excuse to bail. We both know it.', 'The evening news is just your wardrobe screaming into a microphone.'],
    ['Your sofa seems quite available this evening.', 'You spent all day making plans and now you need the sky to cancel them.', 'Tonight’s headline. Local person opens weather app to outsource a social decision.'],
  ],
};

export function metric(value, unit = '') {
  return Number.isFinite(value) ? `${Math.round(value)}${unit}` : '—';
}

export function temperature(value, unit) {
  if (!Number.isFinite(value)) return '—';
  return metric(unit === 'F' ? value * 1.8 + 32 : value, `°${unit}`);
}

export function speed(value, unit) {
  if (!Number.isFinite(value)) return '—';
  return unit === 'F' ? metric(value / 1.609344, ' mph') : metric(value, ' km/h');
}

function precipitation(code) {
  return code >= 51 && code <= 67 || code >= 80 && code <= 82;
}

// The same discomfort scale ranks cities and hours. Lower is better.
export function misery(weather) {
  const { temperature, feels, humidity, rain, code, gust, uv } = weather;
  const apparent = feels ?? temperature;
  const thermal = Math.max(0, 17 - apparent, apparent - 24) * 2;
  const muggy = apparent >= 22 ? Math.max(0, (humidity ?? 0) - 65) / 3 : 0;
  const wet = Math.max((rain ?? 0) * .3, precipitation(code) ? 20 : 0);
  const wind = Math.max(0, (gust ?? 0) - 25) * .45;
  const sunshine = Math.max(0, (uv ?? 0) - 3) * 2;
  const score = thermal + muggy + wet + wind + sunshine + (code >= 95 ? 60 : 0);
  return Math.round(score * 10) / 10;
}

function daypart(time) {
  const hour = Number(time.slice(0, 2));
  if (hour < 5 || hour >= 22) return 'night';
  if (hour < 11) return 'morning';
  if (hour < 16) return 'midday';
  return 'evening';
}

function weatherType({ code, rain, gust, humidity }, apparent) {
  if (code >= 95) return 'storm';
  if (code >= 71 && code <= 77 || code === 85 || code === 86) return 'cold';
  if (precipitation(code) || rain >= 65) return 'rain';
  if (apparent >= 30) return 'heat';
  if (apparent <= 7) return 'cold';
  if (gust >= 45) return 'wind';
  if (humidity >= 75) return 'haze';
  return 'clear';
}

export function roastWeather(weather, level, roll, unit) {
  const { code, feels, humidity, gust, uv, rain, time } = weather;
  const apparent = feels ?? weather.temperature;
  const type = weatherType(weather, apparent);
  const heat = apparent >= 30;
  const windy = gust >= 45;
  const storm = type === 'storm';
  const wet = storm || type === 'rain';
  const period = daypart(time);
  const rows = [];
  if (heat && !wet && period === 'night') rows.push(...bank.hotNight);
  if (heat && !wet && period === 'midday') rows.push(...bank.noonHeat);
  if (type === 'rain' && period === 'morning') rows.push(...bank.morningRain);
  if (wet && windy && !storm) rows.push(...bank.sideways);
  if (heat && humidity >= 70 && !wet) rows.push(...bank.muggyHeat);
  if (uv >= 6 && !wet && period !== 'night') rows.push(...bank.sun);
  rows.push(...bank[type], ...bank[period]);
  const line = rows[roll % rows.length][{ mild: 0, brutal: 1, unhinged: 2 }[level]];
  const facts = {
    storm: 'Thunderstorms in the area. Take shelter indoors.',
    rain: rain >= 65 ? `${metric(rain, '%')} chance of rain. Your umbrella is now infrastructure.` : 'The pavement is accepting apologies in advance.',
    heat: humidity >= 70 ? `${metric(humidity, '%')} humidity. Even the shade needs a shower.` : 'The pavement is considering a career in catering.',
    wind: `Gusts up to ${speed(gust, unit)}. Pack aerodynamic snacks.`,
    cold: 'The door handle is auditioning for a villain role.',
    haze: `${metric(humidity, '%')} humidity. Your hair has made its own plans.`,
    clear: uv >= 6 ? `UV index ${metric(uv)}. Find some shade.` : 'The weather is being unusually cooperative. Use this information wisely.',
  };
  return {
    theme: { storm: 'rain', wind: 'haze' }[type] ?? type,
    line,
    detail: `${time} local · ${Number.isFinite(feels) ? 'Feels like' : 'Currently'} ${temperature(apparent, unit)}. ${facts[type]}`,
    verdict: storm ? 'STAY INSIDE' : wet || heat || windy || type === 'cold' || uv >= 6 ? 'ONLY WITH PREPARATION' : 'YES, FINE',
    advice: [
      storm ? 'Postpone outdoor plans while thunder is nearby. The indoors finally has a solid case.'
        : wet ? 'Wear waterproof shoes. The puddles have ambitions.'
          : type === 'cold' ? 'Wear layers. Give your coat a reason to feel important.'
            : heat ? 'Dress light. Anything heavy is a personal commitment to suffering.'
              : 'Wear whatever you like. The weather has no valid objections.',
      windy ? 'Secure loose items. Your hat does not need to see the world.'
        : humidity >= 70 ? 'Tie your hair back. Humidity has appointed itself your stylist.'
          : 'Your hair might actually cooperate. Try to remain humble.',
      uv >= 6 ? 'Bring water, sunscreen and a hat. Your skin already has enough character.'
        : heat ? 'Take water with you. Getting a headache isn’t a hydration strategy.'
          : 'Drink water anyway. Being comfortable isn’t a medical exemption.',
    ],
  };
}
