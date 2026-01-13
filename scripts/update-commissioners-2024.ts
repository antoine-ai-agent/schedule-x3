import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

// Complete list of European Commissioners 2024-2029
const commissioners = [
  // President
  { id: 'comm-001', name: 'Ursula von der Leyen', portfolio: 'Présidente de la Commission européenne' },
  
  // Executive Vice-Presidents and High Representative
  { id: 'comm-002', name: 'Teresa Ribera', portfolio: 'Transition propre, juste et compétitive' },
  { id: 'comm-003', name: 'Henna Virkkunen', portfolio: 'Souveraineté technologique, sécurité et démocratie' },
  { id: 'comm-004', name: 'Stéphane Séjourné', portfolio: 'Prospérité et stratégie industrielle' },
  { id: 'comm-005', name: 'Kaja Kallas', portfolio: 'Haute représentante pour les affaires étrangères et la politique de sécurité' },
  { id: 'comm-006', name: 'Roxana Mînzatu', portfolio: 'Droits sociaux et compétences, emplois de qualité et état de préparation' },
  { id: 'comm-007', name: 'Raffaele Fitto', portfolio: 'Cohésion et réformes' },
  
  // Commissioners
  { id: 'comm-008', name: 'Maroš Šefčovič', portfolio: 'Commerce et sécurité économique, Relations interinstitutionnelles et transparence' },
  { id: 'comm-009', name: 'Valdis Dombrovskis', portfolio: 'Économie et productivité, Mise en œuvre et simplification' },
  { id: 'comm-010', name: 'Dubravka Šuica', portfolio: 'Méditerranée' },
  { id: 'comm-011', name: 'Olivér Várhelyi', portfolio: 'Santé et bien-être animal' },
  { id: 'comm-012', name: 'Wopke Hoekstra', portfolio: 'Climat, neutralité carbone et croissance propre' },
  { id: 'comm-013', name: 'Andrius Kubilius', portfolio: 'Défense et espace' },
  { id: 'comm-014', name: 'Marta Kos', portfolio: 'Élargissement' },
  { id: 'comm-015', name: 'Jozef Síkela', portfolio: 'Partenariats internationaux' },
  { id: 'comm-016', name: 'Costas Kadis', portfolio: 'Pêche et océans' },
  { id: 'comm-017', name: 'Maria Luís Albuquerque', portfolio: 'Services financiers et union de l\'épargne et des investissements' },
  { id: 'comm-018', name: 'Hadja Lahbib', portfolio: 'Égalité, État de préparation et gestion des crises' },
  { id: 'comm-019', name: 'Magnus Brunner', portfolio: 'Affaires intérieures et migration' },
  { id: 'comm-020', name: 'Jessika Roswall', portfolio: 'Environnement, résilience en matière d\'eau et économie circulaire compétitive' },
  { id: 'comm-021', name: 'Piotr Serafin', portfolio: 'Budget, lutte anti-fraude et administration publique' },
  { id: 'comm-022', name: 'Dan Jørgensen', portfolio: 'Énergie et logement' },
  { id: 'comm-023', name: 'Ekaterina Zaharieva', portfolio: 'Startups, recherche et innovation' },
  { id: 'comm-024', name: 'Michael McGrath', portfolio: 'Démocratie, justice, état de droit et protection des consommateurs' },
  { id: 'comm-025', name: 'Apostolos Tzitzikostas', portfolio: 'Transport durable et tourisme' },
  { id: 'comm-026', name: 'Christophe Hansen', portfolio: 'Agriculture et alimentation' },
  { id: 'comm-027', name: 'Glenn Micallef', portfolio: 'Équité intergénérationnelle, jeunesse, culture et sport' }
];

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

async function updateCommissioners() {
  console.log('🚀 Starting commissioners update...\n');
  
  // Step 1: Update commissioners list
  console.log('📝 Step 1: Updating commissioners list...');
  const { error: commError } = await supabase
    .from('kv_store')
    .upsert({ 
      key: 'commissioners', 
      value: commissioners 
    });

  if (commError) {
    console.error('❌ Error updating commissioners:', commError);
    return;
  }

  console.log(`✅ Updated commissioners list with ${commissioners.length} commissioners\n`);

  // Step 2: Fetch all events
  console.log('📝 Step 2: Fetching events...');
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

  // Step 3: Assign a commissioner to each event
  console.log('📝 Step 3: Assigning commissioners to events...');
  let assignedCount = 0;

  events.forEach(event => {
    const randomCommissioner = getRandomItem(commissioners);
    event.commissioner = {
      id: randomCommissioner.id,
      name: randomCommissioner.name
    };
    assignedCount++;
  });

  console.log(`✅ Assigned commissioners to ${assignedCount} events\n`);

  // Step 4: Save updated events
  console.log('📝 Step 4: Saving updated events...');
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
  console.log('=' .repeat(80));
  console.log('📊 SUMMARY:');
  console.log(`   Commissioners in database: ${commissioners.length}`);
  console.log(`   Events updated: ${assignedCount}`);
  console.log(`   Total events: ${events.length}`);
  console.log('=' .repeat(80));
  console.log('\n✅ Update complete! All events now have a commissioner assigned.\n');
}

updateCommissioners();
