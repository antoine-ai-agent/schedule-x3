import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStatus() {
  console.log('🔍 Checking current database status...\n');
  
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
  
  console.log(`📊 Current database status:`);
  console.log(`   Total events: ${events.length}\n`);
  
  // Group by creation date
  const today = new Date();
  const oneDayAgo = new Date(today);
  oneDayAgo.setHours(oneDayAgo.getHours() - 24);
  
  const recentEvents = events.filter(e => new Date(e.createdAt) > oneDayAgo);
  const oldEvents = events.filter(e => new Date(e.createdAt) <= oneDayAgo);
  
  console.log(`📅 Events by age:`);
  console.log(`   Created in last 24h: ${recentEvents.length}`);
  console.log(`   Older than 24h: ${oldEvents.length}\n`);
  
  // Group by type
  const photoEvents = events.filter(e => e.eventType === 'photo');
  const videoEvents = events.filter(e => e.eventType === 'video');
  
  console.log(`📸 Events by type:`);
  console.log(`   Photo events: ${photoEvents.length}`);
  console.log(`   Video events: ${videoEvents.length}\n`);
  
  // Show sample of recent events
  console.log(`📋 Sample of events (first 10):`);
  events.slice(0, 10).forEach((e, i) => {
    const date = new Date(e.startAt).toLocaleDateString();
    console.log(`   ${i + 1}. [${e.eventType}] ${e.title.substring(0, 40)}... (${date})`);
  });
  
  console.log('\n' + '='.repeat(80));
  console.log('\n💡 To restore from Supabase backup:');
  console.log('   1. Go to Supabase Dashboard → Your Project');
  console.log('   2. Database → Backups');
  console.log('   3. Use Point-in-Time Recovery (if available) or Daily Backup');
  console.log('   4. Restore to ~1-2 hours ago (before script execution)\n');
}

checkStatus();
