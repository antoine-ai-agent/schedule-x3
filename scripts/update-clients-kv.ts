import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

// List of media organizations for the 20% non-European Commission clients
const mediaOrganizations = [
  'France Télévisions',
  'BBC News',
  'CNN International',
  'Reuters',
  'Associated Press',
  'Agence France-Presse (AFP)',
  'Deutsche Welle'
];

interface KVEvent {
  id: string;
  code: string;
  eventType: string;
  status: string;
  title: string;
  client?: { id: string; name: string };
  [key: string]: any;
}

async function analyzeCurrentClients(events: KVEvent[]) {
  console.log('📊 Analyzing current client distribution...\n');
  
  if (!events || events.length === 0) {
    console.log('No events found in database.');
    return;
  }

  // Count clients
  const clientCounts: { [key: string]: number } = {};
  events.forEach(event => {
    const clientName = event.client?.name || 'NULL';
    clientCounts[clientName] = (clientCounts[clientName] || 0) + 1;
  });

  console.log(`Total events: ${events.length}\n`);
  console.log('Current client distribution:');
  Object.entries(clientCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([client, count]) => {
      const percentage = ((count / events.length) * 100).toFixed(1);
      console.log(`  ${client}: ${count} (${percentage}%)`);
    });
}

async function updateClients() {
  console.log('🔄 Starting client update process...\n');
  
  // Fetch events from KV store
  const { data, error } = await supabase
    .from('kv_store')
    .select('value')
    .eq('key', 'events')
    .single();

  if (error) {
    console.error('Error fetching events:', error);
    return;
  }

  if (!data || !data.value) {
    console.log('No events found in KV store.');
    return;
  }

  const events: KVEvent[] = data.value as KVEvent[];
  
  console.log('📋 BEFORE UPDATE:\n');
  await analyzeCurrentClients(events);

  const totalEvents = events.length;
  const europeanCommissionCount = Math.floor(totalEvents * 0.8);
  
  console.log('\n📋 Proposed changes:');
  console.log(`  - ${europeanCommissionCount} events (80%) → "European Commission"`);
  console.log(`  - ${totalEvents - europeanCommissionCount} events (20%) → Random media organizations:`);
  mediaOrganizations.forEach(media => console.log(`    • ${media}`));
  
  console.log('\n🚀 Executing update...\n');

  // Shuffle events for random distribution
  const shuffled = [...events].sort(() => Math.random() - 0.5);
  
  // Update 80% to European Commission
  for (let i = 0; i < europeanCommissionCount; i++) {
    shuffled[i].client = {
      id: 'european-commission',
      name: 'European Commission'
    };
  }

  // Update remaining 20% to random media organizations
  for (let i = europeanCommissionCount; i < totalEvents; i++) {
    const randomMedia = mediaOrganizations[Math.floor(Math.random() * mediaOrganizations.length)];
    const mediaId = randomMedia.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '');
    shuffled[i].client = {
      id: mediaId,
      name: randomMedia
    };
  }

  // Save back to KV store
  const { error: updateError } = await supabase
    .from('kv_store')
    .update({ value: shuffled })
    .eq('key', 'events');

  if (updateError) {
    console.error('Error updating events:', updateError);
    return;
  }

  console.log('✅ Update complete!\n');
  console.log('📊 AFTER UPDATE:\n');
  await analyzeCurrentClients(shuffled);
}

// Execute the update
updateClients();
