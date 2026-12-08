/* ==========================================================================
   DRIVEWAVE — shared mock data (prototype only)
   Single source of truth for programs, packages, instructors, locations and
   reviews, so the homepage, listings and booking flow always agree.
   ========================================================================== */
(function () {
  const img = (id, w = 1200, h) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=80`;
  const face = (id, s = 400) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces&w=${s}&h=${s}&q=80`;

  const programs = [
    {
      id: 'teen-driver-ed', title: 'Teen Driver Education', short: 'Teen Driver Ed', category: 'teens',
      tagline: 'Permit to license, with parents in the loop.',
      desc: 'A state-aligned program that pairs a 30-hour online classroom with patient, dual-control behind-the-wheel sessions and weekly progress reports for parents.',
      duration: '30 hrs online + 6 lessons', audience: 'Ages 15–18 with a learner permit', from: 649,
      features: ['State-aligned online classroom', '6 × 90-min in-car lessons', 'Parent progress reports', 'Free school pickup'],
      icon: 'graduation-cap', color: 'electric', image: img('1560958089-b8a1929cea89')
    },
    {
      id: 'adult-lessons', title: 'Adult Driving Lessons', short: 'Adult Lessons', category: 'adults',
      tagline: 'Never too late. Never judged.',
      desc: 'Flexible, private one-on-one lessons for adults learning on their own schedule, from first time in the driver seat to city-ready confidence.',
      duration: '5 × 90-min lessons', audience: 'First-time adult drivers', from: 429,
      features: ['Evening & weekend slots', 'Calm, judgment-free coaching', 'Custom lesson plan', 'Home or office pickup'],
      icon: 'user-check', color: 'tangerine', image: img('1600320254374-ce2d293c324e')
    },
    {
      id: 'beginner-lessons', title: 'Beginner Driving Lessons', short: 'Beginner Lessons', category: 'adults',
      tagline: 'Start in a parking lot, finish on Main Street.',
      desc: 'Zero-experience friendly. We start with car controls in a quiet lot and build step by step to residential streets, turns and intersections.',
      duration: '3 × 60-min lessons', audience: 'Absolute beginners, any age 16+', from: 249,
      features: ['Quiet-lot first session', 'Controls & mirror basics', 'Residential street practice', 'Written skill checklist'],
      icon: 'sprout', color: 'mint', image: img('1541443131876-44b03de101c5')
    },
    {
      id: 'defensive-driving', title: 'Defensive Driving', short: 'Defensive Driving', category: 'specialty',
      tagline: 'See the hazard before it sees you.',
      desc: 'Hazard perception, space management and emergency responses taught on real roads. Graduates may qualify for insurance discounts with participating carriers.',
      duration: '2 × 120-min lessons', audience: 'Licensed drivers, fleets, new parents', from: 299,
      features: ['Hazard perception drills', 'Following-distance mastery', 'Skid & emergency theory', 'Completion certificate'],
      icon: 'shield-check', color: 'navy', image: img('1619767886558-efdc259cde1a')
    },
    {
      id: 'behind-the-wheel', title: 'Behind-the-Wheel Training', short: 'Behind-the-Wheel', category: 'teens',
      tagline: 'The in-car hours your permit requires.',
      desc: 'Certified in-car instruction that counts toward state-required behind-the-wheel hours, logged digitally and shared with parents after every session.',
      duration: '6 × 60-min lessons', audience: 'Permit holders completing required hours', from: 459,
      features: ['Digitally logged hours', 'Dual-control vehicle', 'Session notes after each drive', 'Weekend availability'],
      icon: 'car-front', color: 'sunny', image: img('1541899481282-d53bffe3c35d')
    },
    {
      id: 'road-test-prep', title: 'Road Test Preparation', short: 'Road Test Prep', category: 'specialty',
      tagline: 'Rehearse the real route. Walk in calm.',
      desc: 'Mock road tests on routes near your local testing center, a detailed scorecard, and our car plus an instructor escort on test day.',
      duration: '4 × 90-min lessons + test day', audience: 'Anyone with a road test booked', from: 549,
      features: ['Mock tests on local routes', 'Parallel & 3-point turn drills', 'Test-day car & escort', 'Free retest lesson'],
      icon: 'clipboard-check', color: 'tangerine', image: img('1621007947382-bb3c3994e3fb')
    },
    {
      id: 'refresher-lessons', title: 'Refresher Driving Lessons', short: 'Refresher', category: 'adults',
      tagline: 'Back behind the wheel, at your pace.',
      desc: 'For drivers returning after a break, moving cities, or rebuilding confidence after an incident. We focus on exactly what you want to feel good about.',
      duration: '2 × 90-min lessons', audience: 'Licensed drivers returning to the road', from: 229,
      features: ['Confidence assessment', 'Custom route planning', 'Highway & merge practice', 'Anxiety-aware coaching'],
      icon: 'rotate-ccw', color: 'mint', image: img('1549317661-bd32c8ce0db2')
    },
    {
      id: 'international-drivers', title: 'International Driver Training', short: 'International', category: 'specialty',
      tagline: 'US roads, rules and right-of-way, decoded.',
      desc: 'Built for newcomers with overseas experience: US signage, four-way stops, school-bus laws and the road test format, taught by multilingual instructors.',
      duration: '3 × 90-min lessons', audience: 'Drivers licensed outside the US', from: 369,
      features: ['Multilingual instructors', 'US rules crash course', 'License conversion guidance', 'Road test format walkthrough'],
      icon: 'globe', color: 'lavender', image: img('1469854523086-cc02fe5d8800')
    },
    {
      id: 'highway-practice', title: 'Highway Driving Practice', short: 'Highway Practice', category: 'specialty',
      tagline: 'Merge like you mean it.',
      desc: 'Structured interstate practice covering on-ramps, lane changes, blind spots, exits and driving at speed in moderate traffic.',
      duration: '2 × 120-min lessons', audience: 'Licensed or late-stage learners', from: 319,
      features: ['On-ramp merge coaching', 'Lane-change system', 'Exit & interchange planning', 'Night driving option'],
      icon: 'route', color: 'electric', image: img('1465447142348-e9952c393450')
    }
  ];

  const packages = [
    { id: 'single', name: 'Single Lesson', price: 89, lessons: 1, minutes: 60, tagline: 'Try us out or top up practice.',
      features: ['1 × 60-min private lesson', 'Dual-control vehicle', 'Home pickup in zone', 'Session notes'], color: 'cloud' },
    { id: 'starter', name: 'Starter Pack', price: 249, lessons: 3, minutes: 60, tagline: 'The foundations, done right.',
      features: ['3 × 60-min lessons', 'Skill checklist', 'Home or school pickup', 'Progress report'], color: 'mint' },
    { id: 'teen', name: 'Teen Driver Package', price: 649, lessons: 6, minutes: 90, tagline: 'Permit to license, parent-approved.',
      features: ['30-hr online classroom', '6 × 90-min lessons', 'Weekly parent reports', 'School pickup', 'Certificate of completion'], color: 'electric' },
    { id: 'adult', name: 'Adult Confidence', price: 429, lessons: 5, minutes: 90, tagline: 'Private, flexible, judgment-free.',
      features: ['5 × 90-min lessons', 'Evening & weekend slots', 'Custom lesson plan', 'Home or office pickup'], color: 'lavender' },
    { id: 'roadtest', name: 'Complete Road Test', price: 549, lessons: 4, minutes: 90, popular: true, tagline: 'Our most-booked path to a license.',
      features: ['4 × 90-min lessons', '2 mock road tests', 'Test-day car & escort', 'Free retest lesson', 'Priority scheduling'], color: 'tangerine' },
    { id: 'unlimited', name: 'Premium Unlimited', price: 1199, lessons: 12, minutes: 120, tagline: '30 days of all-you-need practice.',
      features: ['Up to 12 × 120-min lessons in 30 days', 'Choose any instructor', 'Highway & night driving', 'Test-day car & escort', 'Dedicated success coach'], color: 'navy' }
  ];

  const instructors = [
    { id: 'marcus-reed', name: 'Marcus Reed', role: 'Lead Teen Instructor', years: 12, rating: 4.98, reviews: 412, lessons: 3100,
      languages: ['English'], specialties: ['Teen Driver Ed', 'Road Test Prep'], cities: ['new-york', 'brooklyn'],
      bio: 'Former high-school coach who treats every first drive like game day: calm voice, clear plays, lots of encouragement.',
      photo: face('1507003211169-0a1dd7228f2d'), accent: 'electric' },
    { id: 'elena-alvarez', name: 'Elena Alvarez', role: 'Adult Beginner Specialist', years: 9, rating: 4.97, reviews: 356, lessons: 2400,
      languages: ['English', 'Spanish'], specialties: ['Adult Lessons', 'Anxious Drivers'], cities: ['miami'],
      bio: 'Known for turning nervous first-timers into relaxed, capable drivers. Fully bilingual lessons on request.',
      photo: face('1573497019940-1c28c88b4f3e'), accent: 'tangerine' },
    { id: 'walt-henderson', name: 'Walt Henderson', role: 'Defensive Driving Lead', years: 22, rating: 4.96, reviews: 528, lessons: 6200,
      languages: ['English'], specialties: ['Defensive Driving', 'Highway Practice'], cities: ['austin'],
      bio: 'Two decades of professional driver training. Walt teaches you to read the road three moves ahead.',
      photo: face('1472099645785-5658abf4ff4e'), accent: 'mint' },
    { id: 'nadia-kowalski', name: 'Nadia Kowalski', role: 'International Driver Coach', years: 7, rating: 4.99, reviews: 287, lessons: 1900,
      languages: ['English', 'Polish', 'Russian'], specialties: ['International', 'Refresher'], cities: ['los-angeles', 'san-diego'],
      bio: 'Learned to drive in Warsaw before moving to LA, so she knows exactly which US rules catch newcomers off guard.',
      photo: face('1573496359142-b8d87734a5a2'), accent: 'lavender' },
    { id: 'jordan-ellis', name: 'Jordan Ellis', role: 'Highway & Refresher Coach', years: 6, rating: 4.95, reviews: 198, lessons: 1450,
      languages: ['English', 'French'], specialties: ['Highway Practice', 'Refresher'], cities: ['chicago'],
      bio: 'Lake Shore Drive at rush hour is Jordan’s classroom. Patient, precise, and great with returning drivers.',
      photo: face('1531427186611-ecfd6d936c79'), accent: 'sunny' },
    { id: 'sofia-marino', name: 'Sofia Marino', role: 'Teen & Beginner Instructor', years: 8, rating: 4.97, reviews: 301, lessons: 2050,
      languages: ['English', 'Italian'], specialties: ['Teen Driver Ed', 'Beginner Lessons'], cities: ['brooklyn', 'new-york'],
      bio: 'Brooklyn born and raised. Sofia makes parallel parking on a busy block feel completely doable.',
      photo: face('1580489944761-15a19d654956'), accent: 'electric' }
  ];

  const locations = [
    { id: 'new-york', city: 'New York', state: 'NY', lon: -74.0, lat: 40.75, phone: '(212) 555-0142', hub: '214 W 29th St (sample)',
      zones: ['Midtown', 'Upper West Side', 'Upper East Side', 'Harlem'], instructors: 6, next: 'Tomorrow · 8:30 AM', status: 'High demand', hours: 'Mon–Sun · 7 AM–9 PM' },
    { id: 'brooklyn', city: 'Brooklyn', state: 'NY', lon: -73.95, lat: 40.65, phone: '(718) 555-0167', hub: '88 Atlantic Ave (sample)',
      zones: ['Park Slope', 'Williamsburg', 'Bay Ridge', 'Flatbush'], instructors: 5, next: 'Today · 5:00 PM', status: 'Open', hours: 'Mon–Sun · 7 AM–9 PM' },
    { id: 'los-angeles', city: 'Los Angeles', state: 'CA', lon: -118.24, lat: 34.05, phone: '(213) 555-0118', hub: '1100 S Hope St (sample)',
      zones: ['Downtown', 'Silver Lake', 'Santa Monica', 'Pasadena'], instructors: 7, next: 'Today · 3:30 PM', status: 'Open', hours: 'Mon–Sun · 6 AM–9 PM' },
    { id: 'san-diego', city: 'San Diego', state: 'CA', lon: -117.16, lat: 32.72, phone: '(619) 555-0193', hub: '540 Market St (sample)',
      zones: ['North Park', 'La Jolla', 'Chula Vista', 'Mission Valley'], instructors: 4, next: 'Wed · 10:00 AM', status: 'Open', hours: 'Mon–Sat · 7 AM–8 PM' },
    { id: 'austin', city: 'Austin', state: 'TX', lon: -97.74, lat: 30.27, phone: '(512) 555-0126', hub: '701 Congress Ave (sample)',
      zones: ['Downtown', 'South Congress', 'Round Rock', 'Cedar Park'], instructors: 5, next: 'Today · 6:15 PM', status: 'Open', hours: 'Mon–Sun · 7 AM–9 PM' },
    { id: 'miami', city: 'Miami', state: 'FL', lon: -80.19, lat: 25.76, phone: '(305) 555-0175', hub: '1450 Brickell Ave (sample)',
      zones: ['Brickell', 'Coral Gables', 'Little Havana', 'Miami Beach'], instructors: 4, next: 'Tomorrow · 9:00 AM', status: 'Open', hours: 'Mon–Sun · 7 AM–8 PM' },
    { id: 'chicago', city: 'Chicago', state: 'IL', lon: -87.63, lat: 41.88, phone: '(312) 555-0109', hub: '233 N Michigan Ave (sample)',
      zones: ['The Loop', 'Lincoln Park', 'Wicker Park', 'Evanston'], instructors: 5, next: 'Thu · 4:00 PM', status: 'Waitlist soon', hours: 'Mon–Sat · 7 AM–8 PM' }
  ];

  const testimonials = [
    { name: 'Maddie Thompson', meta: 'Age 17 · Brooklyn, NY', program: 'Teen Driver Education', rating: 5, photo: face('1517841905240-472988babdf9', 200),
      quote: 'I was terrified of the Brooklyn–Queens Expressway. Sofia broke merging down into three simple steps and by week four I was the one telling my mom to relax. Passed my road test on the first try!' },
    { name: 'Robert Castillo', meta: 'Parent · Austin, TX', program: 'Teen Driver Package', rating: 5, photo: face('1560250097-0b93528c311a', 200),
      quote: 'The parent reports are a game changer. After every lesson I knew exactly what my son practiced and what we should work on together over the weekend. Worth every penny.' },
    { name: 'Amara Okafor', meta: 'Relocated from Lagos · Chicago, IL', program: 'International Driver Training', rating: 5, photo: face('1531123897727-8f129e1688ce', 200),
      quote: 'I had driven for ten years, but four-way stops and school-bus rules were brand new. Jordan made me feel like an experienced driver learning a new dialect, not a beginner.' },
    { name: 'Daniel Ruiz', meta: 'Age 34 · Miami, FL', program: 'Adult Confidence', rating: 5, photo: face('1500648767791-00dcc994a43e', 200),
      quote: 'Learning at 34 felt embarrassing until my first lesson with Elena. Zero judgment, evening slots after work, and she picked me up from the office. Licensed in six weeks.' },
    { name: 'Hannah Lee', meta: 'College junior · Los Angeles, CA', program: 'Road Test Prep', rating: 5, photo: face('1438761681033-6461ffad8d80', 200),
      quote: 'We drove the actual routes around the testing center twice. On test day I recognized every turn. The examiner literally said “nice clean drive.”' },
    { name: 'Tyler Brooks', meta: 'Age 16 · San Diego, CA', program: 'Behind-the-Wheel Training', rating: 5, photo: face('1539571696357-5a69c17a67c6', 200),
      quote: 'Booking was so easy I did it between classes on my phone. Nadia is chill but super precise. My parallel parking is honestly better than my dad’s now.' }
  ];

  // Short reviews for the homepage review wall (sample data)
  const shortReviews = [
    { name: 'Priya Natarajan', meta: 'Parent · Chicago, IL', text: 'Pickup from school every Tuesday, report in my inbox by dinner. I stopped worrying after week one.' },
    { name: 'Marco Bellini', meta: 'Age 19 · Brooklyn, NY', text: 'Three-point turns were my nightmare. Two lessons with Sofia and they just clicked.' },
    { name: 'Grace Whitfield', meta: 'Age 52 · Austin, TX', text: 'Returning to driving after 20 years. Walt never once made me feel rushed.' },
    { name: 'Kenji Watanabe', meta: 'New to the US · San Diego, CA', text: 'Nadia explained four-way stops better than any video. Passed my California test first time.' },
    { name: 'Leah Goldberg', meta: 'Parent · New York, NY', text: 'Rescheduled twice because of exams and it took ten seconds each time. Zero fees.' },
    { name: 'Andre Thomas', meta: 'Age 17 · Miami, FL', text: 'The mock test on the real route was clutch. Nothing on test day surprised me.' },
    { name: 'Sofia Petrova', meta: 'Age 28 · Los Angeles, CA', text: 'Lessons in Russian made the first week so much less stressful. Highly recommend.' }
  ];

  window.DW_DATA = { programs, packages, instructors, locations, testimonials, shortReviews, img, face };
})();
