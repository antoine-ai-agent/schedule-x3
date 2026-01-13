import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function cleanAndRecreate() {
  console.log('🔍 Fetching all events...\n');
  
  const { data, error } = await supabase
    .from('kv_store')
    .select('value')
    .eq('key', 'events')
    .single();

  if (error || !data) {
    console.error('Error fetching events:', error);
    return;
  }

  const allEvents = data.value as any[];
  console.log(`📊 Total events in database: ${allEvents.length}`);
  
  // Find events created today (last 24 hours)
  const oneDayAgo = new Date();
  oneDayAgo.setHours(oneDayAgo.getHours() - 24);
  
  const eventsCreatedToday = allEvents.filter(e => {
    const createdAt = new Date(e.createdAt);
    return createdAt > oneDayAgo;
  });

  console.log(`🗑️  Found ${eventsCreatedToday.length} events created in last 24 hours`);
  console.log(`✅ Will keep ${allEvents.length - eventsCreatedToday.length} older events\n`);

  // Keep only events NOT created today
  const eventsToKeep = allEvents.filter(e => {
    const createdAt = new Date(e.createdAt);
    return createdAt <= oneDayAgo;
  });

  // Save the filtered events
  const { error: updateError } = await supabase
    .from('kv_store')
    .update({ value: eventsToKeep })
    .eq('key', 'events');

  if (updateError) {
    console.error('Error updating events:', updateError);
    return;
  }

  console.log('✅ Successfully cleaned database');
  console.log(`   Database now has ${eventsToKeep.length} events\n`);
  console.log('📝 Database is ready for new events');
  console.log('   The create-sample-events.ts script will now create 40 events');
  console.log('   with dates: January 13-17, 2026 (Monday-Friday)');
}

cleanAndRecreate();
