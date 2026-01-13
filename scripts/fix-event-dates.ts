import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixEventDates() {
  console.log('🔍 Fetching events...\n');
  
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
  
  // Get the 40 most recent events (the ones we just created)
  const recentEvents = allEvents
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 40);

  console.log(`🗑️  Removing 40 most recent events (incorrectly dated)...\n`);
  
  // Get IDs of events to remove
  const idsToRemove = new Set(recentEvents.map(e => e.id));
  
  // Filter out the 40 recent events
  const eventsToKeep = allEvents.filter(e => !idsToRemove.has(e.id));
  
  console.log(`✅ Kept ${eventsToKeep.length} existing events`);
  console.log(`❌ Removed ${allEvents.length - eventsToKeep.length} incorrectly dated events\n`);

  // Save the filtered events
  const { error: updateError } = await supabase
    .from('kv_store')
    .update({ value: eventsToKeep })
    .eq('key', 'events');

  if (updateError) {
    console.error('Error updating events:', updateError);
    return;
  }

  console.log('✅ Successfully removed incorrect events from database');
  console.log(`   Database now has ${eventsToKeep.length} events\n`);
  console.log('📝 Now run: npx tsx scripts/create-sample-events.ts');
  console.log('   This will create 40 new events with correct dates (Jan 13-17, 2026)');
}

fixEventDates();
