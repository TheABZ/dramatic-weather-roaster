const lines = {
  heat: [
    'A little warm for anyone attached to being comfortable.',
    'The sun woke up and chose violence.',
    'Congratulations. You live inside an air fryer with zoning laws.',
  ],
  rain: [
    'A lovely day to admire the outdoors from behind glass.',
    'The sky has made its lack of emotional regulation everyone’s problem.',
    'The clouds have filed for divorce and you’re getting custody of the water.',
  ],
  haze: [
    'The air feels like it could use a towel.',
    'This air has the texture of a plastic bag full of soup.',
    'The atmosphere is 90 percent group hug from people you actively avoid.',
  ],
  cold: [
    'A fine opportunity to wear the entire wardrobe.',
    'The air is charging a fee for exposed skin today.',
    'Open the door and immediately become an exhibit in the frozen foods aisle.',
  ],
  wind: [
    'Today’s breeze has a few unsolicited suggestions.',
    'The wind has personal objections to your hair and your walking route.',
    'Secure your belongings. The sky has started repossessing patio furniture.',
  ],
  clear: [
    'Quite pleasant. Suspicious, given the usual standard.',
    'A beautiful day. The sky must need a favor.',
    'The atmosphere has performed one competent shift. Alert the press.',
  ],
};

const intensities = { mild: 0, brutal: 1, unhinged: 2 };

function weatherType({ code, temperature, feels, rain, humidity, gust, uv }) {
  if (code >= 95 || [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code) || rain >= 65) return 'rain';
  if ((feels ?? temperature) >= 32 || temperature >= 30 || uv >= 8) return 'heat';
  if ((feels ?? temperature) <= 7 || [71, 73, 75, 77, 85, 86].includes(code)) return 'cold';
  if (gust >= 45) return 'wind';
  if (humidity >= 75 || [45, 48].includes(code)) return 'haze';
  return 'clear';
}

export function metric(value, unit = '') {
  return Number.isFinite(value) ? `${Math.round(value)}${unit}` : '—';
}

export function roastWeather(weather, level) {
  const { code, feels, temperature, humidity, gust, uv, rain } = weather;
  const type = weatherType(weather);
  const heat = (feels ?? temperature) >= 30;
  const storm = code >= 95;
  const windy = gust >= 45;
  const wet = type === 'rain';
  const cold = type === 'cold';

  const detail = {
    heat: `It feels like ${metric(feels ?? temperature, '°C')}. If the sidewalk offers to grill lunch, believe it.`,
    rain: storm ? 'Actual thunder is on the forecast. The sky would like everyone to take a step back.'
      : rain >= 65 ? `A ${metric(rain, '%')} chance of rain. Your umbrella has been promoted from accessory to infrastructure.`
      : 'The forecast includes wet weather. The pavement is accepting apologies in advance.',
    haze: humidity >= 75 ? `${metric(humidity, '%')} humidity. Your hair has already made its own plans.`
      : 'Visibility is taking a personal day. Even the horizon is staying out of it.',
    cold: `It feels like ${metric(feels ?? temperature, '°C')}. The door handle is auditioning for a villain role.`,
    wind: `Gusts reach ${metric(gust, ' km/h')}. Anything unsecured has a generous travel allowance.`,
    clear: `At ${metric(temperature, '°C')}, the weather is being unusually cooperative. Use this information wisely.`,
  };

  return {
    theme: type === 'wind' ? 'haze' : type,
    line: lines[type][intensities[level] ?? intensities.brutal],
    detail: detail[type],
    verdict: storm ? 'STAY INSIDE' : wet || heat || windy || cold || uv >= 8 ? 'ONLY WITH PREPARATION' : 'YES, FINE',
    advice: [
      storm ? 'Postpone outdoor plans while thunder is nearby. The indoors finally has a solid case.'
        : wet ? 'Wear waterproof shoes. The puddles have ambitions.'
          : cold ? 'Wear layers. Give your coat a reason to feel important.'
            : heat ? 'Dress light. Anything heavy is a personal commitment to suffering.'
              : 'Wear whatever you like. The weather has no valid objections.',
      windy ? 'Secure loose items. Your hat does not need to see the world.'
        : humidity >= 70 ? 'Tie your hair back. Humidity has appointed itself your stylist.'
          : 'Your hair might actually cooperate. Try to remain humble.',
      uv >= 6 ? 'Bring sunscreen and seek shade. Your skin already has enough character.'
        : heat ? 'Take water with you. Getting a headache isn’t a hydration strategy.'
          : 'Drink water anyway. Being comfortable isn’t a medical exemption.',
    ],
  };
}
