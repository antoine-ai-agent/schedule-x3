import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

interface KVEvent {
  id: string;
  code: string;
  eventType: string;
  status: string;
  title: string;
  client?: { id: string; name: string };
  commissioner?: { id: string; name: string };
  staffAssignments?: Array<{
    staffId: string;
    staffName: string;
    role: string;
    isMain: boolean;
    startAt: string;
    endAt: string;
  }>;
  startAt: string;
  endAt: string;
  [key: string]: any;
}

interface Commissioner {
  id: string;
  name: string;
  portfolio?: string;
}

interface Staff {
  id: string;
  name: string;
  role: string;
  type: string;
}

// Video staff roles
const videoRoles = ['Cameraman', 'Director', 'Lighting Technician', 'Makeup Artist', 'Sound Engineer'];

async function getCommissioners(): Promise<Commissioner[]> {
  const { data, error } = await supabase
    .from('kv_store')
    .select('value')
    .eq('key', 'commissioners')
    .single();

  if (error || !data) {
    console.error('Error fetching commissioners:', error);
    return [];
  }

  return data.value as Commissioner[];
}

async function getStaff(): Promise<Staff[]> {
  const { data, error } = await supabase
    .from('kv_store')
    .select('value')
    .eq('key', 'staff')
    .single();

  if (error || !data) {
    console.error('Error fetching staff:', error);
    return [];
  }

  return data.value as Staff[];
}

async function getEvents(): Promise<KVEvent[]> {
  const { data, error } = await supabase
    .from('kv_store')
    .select('value')
    .eq('key', 'events')
    .single();

  if (error || !data) {
    console.error('Error fetching events:', error);
    return [];
  }

  return data.value as KVEvent[];
}

async function saveEvents(events: KVEvent[]): Promise<boolean> {
  const { error } = await supabase
    .from('kv_store')
    .update({ value: events })
    .eq('key', 'events');

  if (error) {
    console.error('Error saving events:', error);
    return false;
  }

  return true;
}

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomItems<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, array.length));
}

async function assignCommissionersAndStaff() {
  console.log('🚀 Starting assignment process...\n');

  // Fetch data
  const commissioners = await getCommissioners();
  const staff = await getStaff();
  const events = await getEvents();

  if (commissioners.length === 0) {
    console.log('❌ No commissioners found in database');
    return;
  }

  if (staff.length === 0) {
    console.log('❌ No staff found in database');
    return;
  }

  if (events.length === 0) {
    console.log('❌ No events found in database');
    return;
  }

  console.log(`📊 Database stats:`);
  console.log(`  - Commissioners: ${commissioners.length}`);
  console.log(`  - Staff members: ${staff.length}`);
  console.log(`  - Total events: ${events.length}\n`);

  // Filter video staff by role (cameraman, director, lighting, makeup, sound)
  const videoStaff = staff.filter(s => {
    const role = s.role?.toLowerCase() || '';
    return videoRoles.some(vr => role.includes(vr.toLowerCase())) || 
           role.includes('camera') || 
           role.includes('video') ||
           role.includes('sound') ||
           role.includes('light') ||
           role.includes('makeup') ||
           role.includes('director');
  });
  
  // If no specific video staff found, use all staff
  const staffToUse = videoStaff.length > 0 ? videoStaff : staff;
  console.log(`  - Video staff found: ${videoStaff.length}`);
  console.log(`  - Staff to use for assignment: ${staffToUse.length}\n`);

  // Analyze events
  const eventsWithoutCommissioner = events.filter(e => !e.commissioner || !e.commissioner.name);
  const videoEventsWithoutStaff = events.filter(e => 
    e.eventType === 'video' && (!e.staffAssignments || e.staffAssignments.length === 0)
  );

  console.log('📋 Analysis:');
  console.log(`  - Events without commissioner: ${eventsWithoutCommissioner.length}`);
  console.log(`  - Video events without staff: ${videoEventsWithoutStaff.length}\n`);

  if (eventsWithoutCommissioner.length === 0 && videoEventsWithoutStaff.length === 0) {
    console.log('✅ All events already have commissioners and staff assigned!');
    return;
  }

  let updatedCount = 0;

  // Assign commissioners to events without one
  eventsWithoutCommissioner.forEach(event => {
    const randomCommissioner = getRandomItem(commissioners);
    event.commissioner = {
      id: randomCommissioner.id,
      name: randomCommissioner.name
    };
    updatedCount++;
  });

  if (eventsWithoutCommissioner.length > 0) {
    console.log(`✅ Assigned commissioners to ${eventsWithoutCommissioner.length} events`);
  }

  // Assign staff to video events without staff
  videoEventsWithoutStaff.forEach(event => {
    // Select 3 random staff members
    const selectedStaff = getRandomItems(staffToUse, 3);
    
    event.staffAssignments = selectedStaff.map((staffMember, index) => ({
      staffId: staffMember.id,
      staffName: staffMember.name,
      role: staffMember.role || videoRoles[index % videoRoles.length],
      isMain: index === 0, // First person is main
      startAt: event.startAt,
      endAt: event.endAt,
      isTimeSubmitted: false
    }));
    updatedCount++;
  });

  if (videoEventsWithoutStaff.length > 0) {
    console.log(`✅ Assigned staff to ${videoEventsWithoutStaff.length} video events`);
  }

  // Save updated events
  console.log('\n💾 Saving changes to database...');
  const success = await saveEvents(events);

  if (success) {
    console.log('✅ All changes saved successfully!\n');
    
    // Show summary
    console.log('📊 Final summary:');
    const eventsWithCommissioner = events.filter(e => e.commissioner && e.commissioner.name);
    const videoEventsWithStaff = events.filter(e => 
      e.eventType === 'video' && e.staffAssignments && e.staffAssignments.length > 0
    );
    
    console.log(`  - Events with commissioner: ${eventsWithCommissioner.length}/${events.length}`);
    console.log(`  - Video events with staff: ${videoEventsWithStaff.length}/${events.filter(e => e.eventType === 'video').length}`);
    console.log(`  - Total updates: ${updatedCount}`);
  } else {
    console.log('❌ Failed to save changes');
  }
}

// Execute
assignCommissionersAndStaff();
