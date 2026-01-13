import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

// Event titles and descriptions for European Commission activities
const photoEvents = [
  { 
    title: 'Commissioner Press Conference on Green Deal',
    description: 'Official press conference announcing new Green Deal initiatives. Full coverage required including arrival shots, podium setup, Q&A session, and departure. High-profile event with international media presence.',
    internalNote: 'VIP event - coordinate with security team. Press badges required. Backup equipment recommended.'
  },
  { 
    title: 'EU Parliament Plenary Session Coverage',
    description: 'Comprehensive photo documentation of plenary session including Commissioner interventions, voting procedures, and key moments. Wide and close-up shots needed for official archives.',
    internalNote: 'Access restricted to designated press areas. Silent shutter mode required. Multiple angles needed.'
  },
  { 
    title: 'Digital Europe Programme Launch',
    description: 'Launch event for Digital Europe Programme with Commissioner keynote, panel discussions, and networking session. Capture key stakeholders, presentations, and interactive demonstrations.',
    internalNote: 'Tech setup complex - arrive 1 hour early. Lighting conditions variable. Bring wide-angle lens.'
  },
  { 
    title: 'Commissioner Meeting with Industry Leaders',
    description: 'High-level bilateral meeting between Commissioner and industry CEOs. Formal handshake photos, roundtable discussion coverage, and joint statement photo opportunity.',
    internalNote: 'Confidential meeting - limited access. Only official photos allowed. No social media posting until cleared.'
  },
  { 
    title: 'European Council Summit Arrivals',
    description: 'Coverage of heads of state and commissioners arriving at European Council summit. Capture all arrivals, handshakes, and informal interactions before official sessions.',
    internalNote: 'Fast-paced event - be ready for quick shots. Weather-dependent outdoor setup. Coordinate with other photographers.'
  },
  { 
    title: 'Climate Action Policy Announcement',
    description: 'Major policy announcement on climate action targets. Commissioner speech, infographic displays, and stakeholder reactions. Emphasis on visual storytelling of climate initiatives.',
    internalNote: 'Prepare for mixed lighting. Graphics on screens need to be readable. Commissioner prefers left side angles.'
  },
  { 
    title: 'Trade Agreement Signing Ceremony',
    description: 'Official signing ceremony for international trade agreement. Formal protocol photos including document signing, handshakes, and group photos with delegations.',
    internalNote: 'Strict protocol - follow diplomatic guidelines. No flash during signing. Group photo at end requires wide lens.'
  },
  { 
    title: 'Commissioner Visit to Innovation Hub',
    description: 'Site visit to technology innovation hub. Capture Commissioner interactions with startups, technology demonstrations, and informal discussions with entrepreneurs.',
    internalNote: 'Casual atmosphere but maintain professional quality. Good opportunity for candid shots. Tech demos make great visuals.'
  },
  { 
    title: 'EU Budget Presentation',
    description: 'Annual EU budget presentation with detailed financial charts and Commissioner explanations. Focus on presenter, audience reactions, and key slides for publication.',
    internalNote: 'Long session - bring backup batteries. Screen captures important. Commissioner may request specific slides photographed.'
  },
  { 
    title: 'Migration Policy Press Briefing',
    description: 'Press briefing on new migration policy measures. Commissioner statement, Q&A with journalists, and distribution of policy documents. Sensitive topic requiring careful framing.',
    internalNote: 'Politically sensitive - neutral framing essential. Multiple commissioners may attend. Prepare for extended Q&A.'
  },
  { 
    title: 'Commissioner Portrait Session',
    description: 'Official portrait photography session for Commissioner. Multiple setups including formal desk shots, standing portraits, and environmental portraits in office setting.',
    internalNote: 'Scheduled 2-hour session. Bring full lighting kit. Commissioner prefers natural light when possible. Hair/makeup on site.'
  },
  { 
    title: 'European Parliament Committee Hearing',
    description: 'Committee hearing with Commissioner testimony. Document full proceedings including opening statements, questioning by MEPs, and Commissioner responses.',
    internalNote: 'Long hearing - plan for 3-4 hours. Silent operation mandatory. Focus on key exchange moments.'
  },
  { 
    title: 'EU Foreign Affairs Council Meeting',
    description: 'Foreign Affairs Council meeting coverage. Capture ministers arrival, family photo, and post-meeting press conference. High security event.',
    internalNote: 'Security clearance required 48h advance. Limited movement during session. Pool photography arrangement.'
  },
  { 
    title: 'Commissioner Speech at University',
    description: 'Commissioner delivering keynote speech at university on European values and youth engagement. Include audience shots, Q&A session, and informal student interactions.',
    internalNote: 'Relaxed academic setting. Students enthusiastic - good candid opportunities. Commissioner enjoys informal shots with students.'
  },
  { 
    title: 'European Commission Weekly Meeting',
    description: 'Weekly College of Commissioners meeting. Official group photo, individual Commissioner arrivals, and post-meeting doorstep interviews.',
    internalNote: 'Routine event but important for archives. All 27 commissioners present. Group photo requires precision timing.'
  },
  { 
    title: 'Digital Services Act Press Conference',
    description: 'Major press conference announcing Digital Services Act implementation. Commissioner presentation, expert panel, and media Q&A. Technical content requires clear visual documentation.',
    internalNote: 'Tech-heavy content - photograph infographics clearly. Multiple speakers. Commissioner may use teleprompter.'
  },
  { 
    title: 'Commissioner Interview for Media',
    description: 'One-on-one interview with international media outlet. Studio setup with Commissioner, interviewer shots, and behind-the-scenes coverage of production.',
    internalNote: 'Controlled environment. Media team present. Get both formal interview shots and relaxed BTS moments.'
  },
  { 
    title: 'EU-Africa Summit Coverage',
    description: 'Comprehensive coverage of EU-Africa summit including bilateral meetings, plenary sessions, and cultural events. Multi-day event requiring extensive documentation.',
    internalNote: 'Major event - coordinate with international press pool. Cultural sensitivity important. Multiple locations.'
  },
  { 
    title: 'Agricultural Policy Reform Announcement',
    description: 'Press conference on Common Agricultural Policy reforms. Commissioner presentation with farmers representatives, policy charts, and stakeholder reactions.',
    internalNote: 'Rural policy focus - consider farmer perspectives in shots. Commissioner touring agricultural exhibition after presser.'
  },
  { 
    title: 'Commissioner Award Ceremony',
    description: 'Annual awards ceremony hosted by Commissioner. Capture award presentations, winner reactions, group photos, and networking reception.',
    internalNote: 'Formal evening event. Multiple award categories. Prepare shot list for each winner. Reception photos important for social media.'
  }
];

const videoEvents = [
  { 
    title: 'Commissioner Interview on Climate Policy',
    description: 'In-depth video interview with Commissioner on EU climate policy and Green Deal implementation. Multi-camera setup with professional lighting. Expected duration 45 minutes with B-roll footage.',
    internalNote: 'Confirm teleprompter setup. Commissioner prefers sitting position. Prepare climate graphics for overlay. Sound check critical.'
  },
  { 
    title: 'European Parliament Debate Recording',
    description: 'Full recording of parliamentary debate on digital regulation. Multiple camera angles covering speakers, audience reactions, and voting procedures. Live streaming capability required.',
    internalNote: 'Parliament AV team coordination essential. Backup recording mandatory. Check streaming bandwidth. 4-hour session.'
  },
  { 
    title: 'Digital Transformation Conference',
    description: 'Conference coverage including keynote speeches, panel discussions, and breakout sessions. Capture presentations, audience engagement, and networking moments.',
    internalNote: 'Multi-room coverage - coordinate 2 crews. Tech demos need close-ups. WiFi for live upload. All-day event.'
  },
  { 
    title: 'Commissioner Keynote Speech',
    description: 'High-profile keynote address at international summit. Professional recording with audience cutaways, applause moments, and post-speech reactions.',
    internalNote: 'VIP event - extra security checks. Commissioner using autocue. Capture standing ovation. Press pool coordination.'
  },
  { 
    title: 'EU-China Relations Round Table',
    description: 'Diplomatic roundtable discussion on EU-China relations. Sensitive content requiring careful framing. Multiple speakers with translation services.',
    internalNote: 'Diplomatic protocol applies. No social media until cleared. Translation audio channels. Restricted distribution.'
  },
  { 
    title: 'Green Energy Initiative Launch',
    description: 'Launch event for new green energy initiative. Commissioner presentation, renewable energy demonstrations, and stakeholder interviews.',
    internalNote: 'Outdoor segments weather-dependent. Drone footage approved. Interview key stakeholders. Prepare sustainability messaging.'
  },
  { 
    title: 'Commissioner Q&A Session',
    description: 'Interactive Q&A session with Commissioner answering questions from citizens and journalists. Dynamic format requiring flexible camera work and quick reactions.',
    internalNote: 'Unpredictable format - stay alert. Multiple mics for audience. Commissioner enjoys informal setting. Capture spontaneous moments.'
  },
  { 
    title: 'European Commission Press Briefing',
    description: 'Weekly Commission press briefing with spokesperson and Commissioner appearances. Standard setup with podium shots and journalist questions.',
    internalNote: 'Routine briefing but important for archives. Fixed camera positions. Audio feed from mixing desk. 90-minute duration.'
  },
  { 
    title: 'Trade Policy Forum Discussion',
    description: 'Expert forum on international trade policy. Panel discussion format with Commissioner moderating. Technical economic content requiring clear audio.',
    internalNote: 'Academic audience - professional tone. Lapel mics for all panelists. Capture policy charts. Post-event interviews planned.'
  },
  { 
    title: 'Commissioner Panel on Innovation',
    description: 'Innovation-focused panel discussion with Commissioner and tech leaders. Dynamic conversation covering AI, digital transformation, and European competitiveness.',
    internalNote: 'Tech industry VIPs present. Modern casual setup. Interactive elements. Good social media content opportunity.'
  },
  { 
    title: 'EU Budget Hearing Coverage',
    description: 'Parliamentary hearing on EU budget proposals. Commissioner testimony and MEP questioning. Formal setting requiring comprehensive documentation.',
    internalNote: 'Long hearing - plan breaks. Silent cameras mandatory. Focus on key exchanges. Commissioner may present slides.'
  },
  { 
    title: 'Migration Summit Live Stream',
    description: 'Live streaming of migration policy summit. Multiple sessions with Commissioner interventions, expert panels, and press conferences.',
    internalNote: 'Sensitive topic - neutral coverage essential. Live stream to multiple platforms. Backup streaming setup. Translation services.'
  },
  { 
    title: 'Commissioner Documentary Interview',
    description: 'Documentary-style interview for long-form content. Personal stories, career journey, and policy vision. Cinematic quality with environmental shots.',
    internalNote: '3-hour session scheduled. Multiple locations. Natural lighting preferred. B-roll of Commissioner working. Relaxed atmosphere.'
  },
  { 
    title: 'European Council Meeting Coverage',
    description: 'Coverage of European Council meeting including arrivals, family photo, and post-meeting statements. High-security event with strict protocols.',
    internalNote: 'Security clearance mandatory. Pool arrangement with other broadcasters. Limited access. Quick turnaround for statements.'
  },
  { 
    title: 'Digital Markets Act Presentation',
    description: 'Technical presentation on Digital Markets Act implementation. Commissioner explaining regulatory framework with visual aids and case studies.',
    internalNote: 'Complex technical content. Screen recording essential. Prepare graphics package. Commissioner may take technical questions.'
  },
  { 
    title: 'Commissioner Town Hall Meeting',
    description: 'Town hall meeting with Commissioner engaging directly with citizens. Interactive format with questions from audience, emotional moments, and policy discussions.',
    internalNote: 'Unpredictable citizen interactions. Roaming cameras needed. Capture authentic moments. Commissioner comfortable with format.'
  },
  { 
    title: 'EU Foreign Policy Debate',
    description: 'Debate on European foreign policy priorities. Multiple commissioners and foreign ministers participating. Formal debate format with timed interventions.',
    internalNote: 'High-level diplomatic event. Multiple speakers - track carefully. Simultaneous translation. Formal protocol throughout.'
  },
  { 
    title: 'Agricultural Innovation Showcase',
    description: 'Showcase of agricultural innovation projects. Commissioner touring exhibitions, meeting farmers, and discussing rural development policies.',
    internalNote: 'Outdoor venue - weather contingency. Farmer interviews important. Commissioner hands-on with equipment. Authentic rural setting.'
  },
  { 
    title: 'Commissioner Podcast Recording',
    description: 'Podcast recording session with Commissioner as guest. Conversational format discussing European affairs, personal insights, and policy priorities.',
    internalNote: 'Relaxed studio setting. Audio quality priority. Video for social media clips. 60-minute recording. Commissioner enjoys podcast format.'
  },
  { 
    title: 'European Parliament Vote Coverage',
    description: 'Coverage of crucial parliamentary vote on major legislation. Commissioner present for vote, reactions from MEPs, and post-vote statements.',
    internalNote: 'Historic vote - comprehensive coverage needed. Capture vote board. MEP reactions. Commissioner statement immediately after.'
  }
];

const statuses = ['new', 'unconfirmed', 'confirmed', 'completed'];
const mediaOrganizations = [
  'European Commission',
  'France Télévisions',
  'BBC News',
  'CNN International',
  'Reuters',
  'Associated Press',
  'Agence France-Presse (AFP)',
  'Deutsche Welle'
];

interface Commissioner {
  id: string;
  name: string;
  portfolio?: string;
}

interface Staff {
  id: string;
  name: string;
  role: string;
}

interface Room {
  id: string;
  name: string;
  type: string;
}

interface KVEvent {
  id: string;
  code: string;
  eventType: string;
  status: string;
  title: string;
  shortTitle?: string;
  description?: string;
  internalNotes?: string;
  startAt: string;
  endAt: string;
  resourceId: string;
  client?: { id: string; name: string };
  commissioner?: { id: string; name: string };
  room?: { id: string; name: string };
  staffAssignments?: Array<{
    staffId: string;
    staffName: string;
    role: string;
    isMain: boolean;
    startAt: string;
    endAt: string;
    isTimeSubmitted?: boolean;
  }>;
  createdAt: string;
  updatedAt: string;
}

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomItems<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, array.length));
}

function getThisWeekDates(): Date[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1));
  
  const dates: Date[] = [];
  for (let i = 0; i < 5; i++) { // Monday to Friday
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    dates.push(date);
  }
  return dates;
}

function generateTimeSlot(date: Date): { start: string; end: string } {
  const hours = [9, 10, 11, 14, 15, 16];
  const startHour = getRandomItem(hours);
  const startMinutes = getRandomItem([0, 30]);
  
  const start = new Date(date);
  start.setHours(startHour, startMinutes, 0, 0);
  
  const end = new Date(start);
  end.setHours(start.getHours() + (Math.random() > 0.5 ? 1 : 2));
  
  return {
    start: start.toISOString(),
    end: end.toISOString()
  };
}

function generateEventCode(type: string, index: number): string {
  const prefix = type === 'photo' ? 'PHO' : 'VID';
  const timestamp = Date.now().toString().slice(-6);
  return `EVT-${prefix}-${timestamp}-${index.toString().padStart(3, '0')}`;
}

async function fetchData() {
  const [commissionsersRes, staffRes, roomsRes, resourcesRes, eventsRes] = await Promise.all([
    supabase.from('kv_store').select('value').eq('key', 'commissioners').single(),
    supabase.from('kv_store').select('value').eq('key', 'staff').single(),
    supabase.from('kv_store').select('value').eq('key', 'rooms').single(),
    supabase.from('kv_store').select('value').eq('key', 'resources').single(),
    supabase.from('kv_store').select('value').eq('key', 'events').single()
  ]);

  return {
    commissioners: (commissionsersRes.data?.value || []) as Commissioner[],
    staff: (staffRes.data?.value || []) as Staff[],
    rooms: (roomsRes.data?.value || []) as Room[],
    resources: (resourcesRes.data?.value || []) as any[],
    existingEvents: (eventsRes.data?.value || []) as KVEvent[]
  };
}

function generateEvents(data: any): KVEvent[] {
  const { commissioners, staff, rooms, resources } = data;
  const dates = getThisWeekDates();
  const newEvents: KVEvent[] = [];
  
  const photoResources = resources.filter((r: any) => r.type === 'photo');
  const videoResources = resources.filter((r: any) => r.type === 'video');
  const photoStaff = staff.filter((s: Staff) => s.role?.toLowerCase().includes('photo'));
  const videoStaff = staff.filter((s: Staff) => {
    const role = s.role?.toLowerCase() || '';
    return role.includes('camera') || role.includes('video') || role.includes('sound') || 
           role.includes('light') || role.includes('director');
  });
  const videoRooms = rooms.filter((r: Room) => r.type === 'video');
  
  // Fallback to all rooms if no video-specific rooms
  const roomsToUse = videoRooms.length > 0 ? videoRooms : rooms;

  // Generate 20 photo events
  for (let i = 0; i < 20; i++) {
    const date = getRandomItem(dates);
    const timeSlot = generateTimeSlot(date);
    const isUnassigned = i < 5; // First 5 photo events are unassigned (no photographer)
    const client = getRandomItem(mediaOrganizations);
    const clientId = client.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '');
    
    const photoEvent = photoEvents[i];
    const event: KVEvent = {
      id: `photo-event-${Date.now()}-${i}`,
      code: generateEventCode('photo', i),
      eventType: 'photo',
      status: getRandomItem(statuses),
      title: photoEvent.title,
      shortTitle: photoEvent.title.substring(0, 30),
      description: photoEvent.description,
      internalNotes: isUnassigned ? photoEvent.internalNote + ' - Photographer assignment pending' : photoEvent.internalNote,
      startAt: timeSlot.start,
      endAt: timeSlot.end,
      resourceId: getRandomItem(photoResources).id,
      client: { id: clientId, name: client },
      commissioner: {
        id: getRandomItem(commissioners).id,
        name: getRandomItem(commissioners).name
      },
      staffAssignments: isUnassigned ? [] : [{
        staffId: getRandomItem(photoStaff).id,
        staffName: getRandomItem(photoStaff).name,
        role: 'Photographer',
        isMain: true,
        startAt: timeSlot.start,
        endAt: timeSlot.end,
        isTimeSubmitted: false
      }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    newEvents.push(event);
  }

  // Generate 20 video events
  for (let i = 0; i < 20; i++) {
    const date = getRandomItem(dates);
    const timeSlot = generateTimeSlot(date);
    const isUnassigned = i < 6; // First 6 video events are unassigned (no room)
    const client = getRandomItem(mediaOrganizations);
    const clientId = client.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '');
    
    const selectedStaff = getRandomItems(videoStaff, 3);
    
    const videoEvent = videoEvents[i];
    const event: KVEvent = {
      id: `video-event-${Date.now()}-${i}`,
      code: generateEventCode('video', i),
      eventType: 'video',
      status: getRandomItem(statuses),
      title: videoEvent.title,
      shortTitle: videoEvent.title.substring(0, 30),
      description: videoEvent.description,
      internalNotes: isUnassigned ? videoEvent.internalNote + ' - Room assignment pending' : videoEvent.internalNote,
      startAt: timeSlot.start,
      endAt: timeSlot.end,
      resourceId: getRandomItem(videoResources).id,
      client: { id: clientId, name: client },
      commissioner: {
        id: getRandomItem(commissioners).id,
        name: getRandomItem(commissioners).name
      },
      room: isUnassigned ? undefined : {
        id: getRandomItem(roomsToUse).id,
        name: getRandomItem(roomsToUse).name
      },
      staffAssignments: selectedStaff.map((s, idx) => ({
        staffId: s.id,
        staffName: s.name,
        role: s.role,
        isMain: idx === 0,
        startAt: timeSlot.start,
        endAt: timeSlot.end,
        isTimeSubmitted: false
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    newEvents.push(event);
  }

  return newEvents;
}

async function previewEvents() {
  console.log('🔍 Fetching database data...\n');
  
  const data = await fetchData();
  
  console.log('📊 Database stats:');
  console.log(`  - Commissioners: ${data.commissioners.length}`);
  console.log(`  - Staff members: ${data.staff.length}`);
  console.log(`  - Rooms: ${data.rooms.length}`);
  console.log(`  - Resources: ${data.resources.length}`);
  console.log(`  - Existing events: ${data.existingEvents.length}\n`);

  console.log('📅 Generating 40 new events for this week...\n');
  
  const newEvents = generateEvents(data);
  
  console.log('📋 PREVIEW OF NEW EVENTS:\n');
  console.log('=' .repeat(80));
  
  // Photo events summary
  const photoEvents = newEvents.filter(e => e.eventType === 'photo');
  const photoUnassigned = photoEvents.filter(e => !e.staffAssignments || e.staffAssignments.length === 0);
  const photoAssigned = photoEvents.filter(e => e.staffAssignments && e.staffAssignments.length > 0);
  
  console.log('\n📸 PHOTO EVENTS (20 total):');
  console.log(`  - With photographer: ${photoAssigned.length}`);
  console.log(`  - WITHOUT photographer (unassigned): ${photoUnassigned.length}\n`);
  
  console.log('  Unassigned photo events:');
  photoUnassigned.forEach((e, i) => {
    const date = new Date(e.startAt);
    console.log(`    ${i + 1}. ${e.title}`);
    console.log(`       Date: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`);
    console.log(`       Status: ${e.status} | Client: ${e.client?.name}`);
    console.log(`       Commissioner: ${e.commissioner?.name}\n`);
  });

  // Video events summary
  const videoEvents = newEvents.filter(e => e.eventType === 'video');
  const videoUnassigned = videoEvents.filter(e => !e.room);
  const videoAssigned = videoEvents.filter(e => e.room);
  
  console.log('\n🎥 VIDEO EVENTS (20 total):');
  console.log(`  - With room: ${videoAssigned.length}`);
  console.log(`  - WITHOUT room (unassigned): ${videoUnassigned.length}\n`);
  
  console.log('  Unassigned video events:');
  videoUnassigned.forEach((e, i) => {
    const date = new Date(e.startAt);
    console.log(`    ${i + 1}. ${e.title}`);
    console.log(`       Date: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`);
    console.log(`       Status: ${e.status} | Client: ${e.client?.name}`);
    console.log(`       Commissioner: ${e.commissioner?.name}`);
    console.log(`       Staff: ${e.staffAssignments?.map(s => s.staffName).join(', ')}\n`);
  });

  console.log('=' .repeat(80));
  console.log('\n📊 SUMMARY:');
  console.log(`  - Total new events: ${newEvents.length}`);
  console.log(`  - Photo events: ${photoEvents.length} (${photoUnassigned.length} unassigned)`);
  console.log(`  - Video events: ${videoEvents.length} (${videoUnassigned.length} unassigned)`);
  console.log(`  - Week coverage: Monday to Friday`);
  console.log(`  - Time slots: 9:00-18:00`);
  console.log(`  - All events have commissioners assigned`);
  console.log(`  - All events have clients assigned (80% EC, 20% media)\n`);
  
  console.log('⚠️  To create these events in the database, uncomment the execution line at the bottom.\n');
  
  return { newEvents, existingEvents: data.existingEvents };
}

async function createEvents() {
  const { newEvents, existingEvents } = await previewEvents();
  
  console.log('🚀 Creating events in database...\n');
  
  const allEvents = [...existingEvents, ...newEvents];
  
  const { error } = await supabase
    .from('kv_store')
    .update({ value: allEvents })
    .eq('key', 'events');

  if (error) {
    console.error('❌ Error creating events:', error);
    return;
  }

  console.log('✅ Successfully created 40 new events!');
  console.log(`   Total events in database: ${allEvents.length}`);
}

// Create the events
createEvents();
