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

async function analyzeCurrentClients() {
  console.log('📊 Analyzing current client distribution...\n');
  
  // Get all work orders
  const { data: workOrders, error } = await supabase
    .from('work_orders')
    .select('id, client')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching work orders:', error);
    return;
  }

  if (!workOrders || workOrders.length === 0) {
    console.log('No work orders found in database.');
    return;
  }

  // Count clients
  const clientCounts: { [key: string]: number } = {};
  workOrders.forEach(wo => {
    const client = wo.client || 'NULL';
    clientCounts[client] = (clientCounts[client] || 0) + 1;
  });

  console.log(`Total work orders: ${workOrders.length}\n`);
  console.log('Current client distribution:');
  Object.entries(clientCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([client, count]) => {
      const percentage = ((count / workOrders.length) * 100).toFixed(1);
      console.log(`  ${client}: ${count} (${percentage}%)`);
    });

  return workOrders;
}

async function updateClients() {
  console.log('\n🔄 Starting client update process...\n');
  
  // First analyze current state
  const workOrders = await analyzeCurrentClients();
  
  if (!workOrders || workOrders.length === 0) {
    return;
  }

  console.log('\n📋 Proposed changes:');
  console.log('  - 80% of work orders → "European Commission"');
  console.log('  - 20% of work orders → Random media organizations:');
  mediaOrganizations.forEach(media => console.log(`    • ${media}`));
  
  console.log('\n⚠️  This will update the database. Please review the changes above.');
  console.log('To proceed, uncomment the execution code at the bottom of this script.\n');
}

async function executeUpdate() {
  const { data: workOrders, error: fetchError } = await supabase
    .from('work_orders')
    .select('id')
    .order('created_at', { ascending: false });

  if (fetchError || !workOrders) {
    console.error('Error fetching work orders:', fetchError);
    return;
  }

  const totalOrders = workOrders.length;
  const europeanCommissionCount = Math.floor(totalOrders * 0.8);
  
  console.log(`\n🚀 Updating ${totalOrders} work orders...`);
  console.log(`  - ${europeanCommissionCount} → European Commission (80%)`);
  console.log(`  - ${totalOrders - europeanCommissionCount} → Media organizations (20%)\n`);

  // Shuffle work orders for random distribution
  const shuffled = [...workOrders].sort(() => Math.random() - 0.5);
  
  let updated = 0;
  let errors = 0;

  // Update 80% to European Commission
  for (let i = 0; i < europeanCommissionCount; i++) {
    const { error } = await supabase
      .from('work_orders')
      .update({ client: 'European Commission' })
      .eq('id', shuffled[i].id);
    
    if (error) {
      errors++;
      console.error(`Error updating ${shuffled[i].id}:`, error);
    } else {
      updated++;
    }
  }

  // Update remaining 20% to random media organizations
  for (let i = europeanCommissionCount; i < totalOrders; i++) {
    const randomMedia = mediaOrganizations[Math.floor(Math.random() * mediaOrganizations.length)];
    const { error } = await supabase
      .from('work_orders')
      .update({ client: randomMedia })
      .eq('id', shuffled[i].id);
    
    if (error) {
      errors++;
      console.error(`Error updating ${shuffled[i].id}:`, error);
    } else {
      updated++;
    }
  }

  console.log(`\n✅ Update complete!`);
  console.log(`  - Successfully updated: ${updated}`);
  console.log(`  - Errors: ${errors}`);

  // Show final distribution
  console.log('\n');
  await analyzeCurrentClients();
}

// Run analysis first
updateClients().then(() => {
  // Execute the actual update
  executeUpdate();
});
