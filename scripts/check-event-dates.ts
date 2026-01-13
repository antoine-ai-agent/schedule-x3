import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkEventDates() {
  console.log('🔍 Checking dates of recently created events...\n');
  
  const { data, error } = await supabase
    .from('kv_store')
    .select('value')
    .eq('key', 'events')
    .single();

  if (error || !data) {
    console.error('Error fetching events:', error);
    return;
  }

  const events = data.value as any[];
  
  // Get the 40 most recent events (sorted by createdAt)
  const recentEvents = events
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 40);

  console.log(`📊 Found ${recentEvents.length} most recent events\n`);

  // Group by date
  const eventsByDate: { [key: string]: any[] } = {};
  
  recentEvents.forEach(event => {
    const date = new Date(event.startAt);
    const dateKey = date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    if (!eventsByDate[dateKey]) {
      eventsByDate[dateKey] = [];
    }
    eventsByDate[dateKey].push(event);
  });

  console.log('📅 Events distribution by date:\n');
  
  Object.keys(eventsByDate).sort((a, b) => {
    return new Date(eventsByDate[a][0].startAt).getTime() - new Date(eventsByDate[b][0].startAt).getTime();
  }).forEach(dateKey => {
    const eventsOnDate = eventsByDate[dateKey];
    const photoCount = eventsOnDate.filter(e => e.eventType === 'photo').length;
    const videoCount = eventsOnDate.filter(e => e.eventType === 'video').length;
    
    console.log(`${dateKey}:`);
    console.log(`  Total: ${eventsOnDate.length} events (${photoCount} photo, ${videoCount} video)`);
    console.log(`  Sample titles:`);
    eventsOnDate.slice(0, 3).forEach(e => {
      const time = new Date(e.startAt).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      console.log(`    - [${time}] ${e.title.substring(0, 50)}...`);
    });
    console.log('');
  });

  // Check if dates are in the correct week (Jan 13-17, 2026)
  const targetWeekStart = new Date('2026-01-12T00:00:00');
  const targetWeekEnd = new Date('2026-01-16T23:59:59');
  
  const eventsInTargetWeek = recentEvents.filter(e => {
    const eventDate = new Date(e.startAt);
    return eventDate >= targetWeekStart && eventDate <= targetWeekEnd;
  });

  console.log('📊 Summary:');
  console.log(`  Events in target week (Jan 12-16, 2026): ${eventsInTargetWeek.length}/40`);
  console.log(`  Events outside target week: ${40 - eventsInTargetWeek.length}`);
  
  if (eventsInTargetWeek.length < 40) {
    console.log('\n⚠️  Some events are not in the target week (Jan 12-16, 2026)');
    console.log('   This may be why you cannot see them in the calendar.');
  } else {
    console.log('\n✅ All 40 events are in the target week (Jan 12-16, 2026)');
  }
}

checkEventDates();
