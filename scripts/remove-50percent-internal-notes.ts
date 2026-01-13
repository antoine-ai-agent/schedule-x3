import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function remove50PercentInternalNotes() {
  console.log('🚀 Starting internal notes removal process...\n');
  
  // Fetch all events
  console.log('📝 Step 1: Fetching events...');
  const { data: eventsData, error: eventsError } = await supabase
    .from('kv_store')
    .select('value')
    .eq('key', 'events')
    .single();

  if (eventsError || !eventsData) {
    console.error('❌ Error fetching events:', eventsError);
    return;
  }

  const events = eventsData.value as any[];
  console.log(`📊 Found ${events.length} events\n`);

  // Filter events that have internal notes
  const eventsWithNotes = events.filter(e => e.internalNotes && e.internalNotes.trim() !== '');
  console.log(`📋 Events with internal notes: ${eventsWithNotes.length}`);

  // Calculate 50% of events with notes
  const countToRemove = Math.floor(eventsWithNotes.length * 0.5);
  console.log(`🎯 Will remove notes from ${countToRemove} events (50%)\n`);

  // Shuffle events with notes randomly
  const shuffled = [...eventsWithNotes].sort(() => Math.random() - 0.5);
  
  // Select first 50% to remove notes
  const eventsToRemoveNotes = shuffled.slice(0, countToRemove);
  const idsToRemoveNotes = new Set(eventsToRemoveNotes.map(e => e.id));

  console.log('📝 Step 2: Removing internal notes from selected events...');
  
  let removedCount = 0;
  events.forEach(event => {
    if (idsToRemoveNotes.has(event.id)) {
      event.internalNotes = '';
      removedCount++;
    }
  });

  console.log(`✅ Removed internal notes from ${removedCount} events\n`);

  // Save updated events
  console.log('📝 Step 3: Saving updated events...');
  const { error: updateError } = await supabase
    .from('kv_store')
    .update({ value: events })
    .eq('key', 'events');

  if (updateError) {
    console.error('❌ Error saving events:', updateError);
    return;
  }

  console.log('✅ All events saved successfully!\n');

  // Summary
  const remainingWithNotes = events.filter(e => e.internalNotes && e.internalNotes.trim() !== '').length;
  
  console.log('=' .repeat(80));
  console.log('📊 SUMMARY:');
  console.log(`   Total events: ${events.length}`);
  console.log(`   Events with notes before: ${eventsWithNotes.length}`);
  console.log(`   Notes removed from: ${removedCount} events`);
  console.log(`   Events with notes after: ${remainingWithNotes}`);
  console.log(`   Percentage removed: ${Math.round((removedCount / eventsWithNotes.length) * 100)}%`);
  console.log('=' .repeat(80));
  console.log('\n✅ Process complete! 50% of internal notes have been removed.\n');
}

remove50PercentInternalNotes();
