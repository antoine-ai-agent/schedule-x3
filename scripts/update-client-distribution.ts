import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

const clients = {
  europeanCommission: {
    id: 'european-commission',
    name: 'European Commission',
    weight: 80
  },
  mediaOrganizations: [
    { id: 'bbc-news', name: 'BBC News' },
    { id: 'cnn-international', name: 'CNN International' },
    { id: 'france-televisions', name: 'France Télévisions' },
    { id: 'arte', name: 'ARTE' },
    { id: 'euronews', name: 'Euronews' },
    { id: 'politico-europe', name: 'POLITICO Europe' },
    { id: 'reuters', name: 'Reuters' },
    { id: 'afp', name: 'Agence France-Presse (AFP)' },
    { id: 'dw', name: 'Deutsche Welle' },
    { id: 'financial-times', name: 'Financial Times' }
  ]
};

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

async function updateClientDistribution() {
  console.log('🚀 Starting client distribution update...\n');
  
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

  const shuffledEvents = shuffleArray(events);
  const ecCount = Math.floor(events.length * 0.8);
  const mediaCount = events.length - ecCount;

  console.log('📝 Assigning clients...');
  console.log(`   European Commission: ${ecCount} events`);
  console.log(`   Media organizations: ${mediaCount} events\n`);

  let ecAssigned = 0;
  let mediaAssigned = 0;
  const mediaDistribution: { [key: string]: number } = {};

  clients.mediaOrganizations.forEach(media => {
    mediaDistribution[media.name] = 0;
  });

  shuffledEvents.forEach((event, index) => {
    if (index < ecCount) {
      event.client = {
        id: clients.europeanCommission.id,
        name: clients.europeanCommission.name
      };
      ecAssigned++;
    } else {
      const media = getRandomItem(clients.mediaOrganizations);
      event.client = {
        id: media.id,
        name: media.name
      };
      mediaAssigned++;
      mediaDistribution[media.name]++;
    }
  });

  console.log('✅ Client assignment complete!\n');
  console.log('📊 Distribution:');
  console.log(`   European Commission: ${ecAssigned} events\n`);
  console.log('   Media organizations:');
  
  Object.entries(mediaDistribution)
    .sort((a, b) => b[1] - a[1])
    .forEach(([media, count]) => {
      if (count > 0) {
        console.log(`     - ${media}: ${count} events`);
      }
    });

  const { error: updateError } = await supabase
    .from('kv_store')
    .update({ value: events })
    .eq('key', 'events');

  if (updateError) {
    console.error('❌ Error saving events:', updateError);
    return;
  }

  console.log('\n✅ All events saved successfully!');
  console.log(`\n📊 Total events: ${events.length}`);
}

updateClientDistribution();
