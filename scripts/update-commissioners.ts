import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

const commissioners = [
  // Présidente
  { id: 'comm-1', name: 'Ursula von der Leyen', portfolio: 'Présidente' },
  
  // Vice-présidents exécutifs et haute représentante
  { id: 'comm-2', name: 'Teresa Ribera', portfolio: 'Transition propre, juste et compétitive' },
  { id: 'comm-3', name: 'Henna Virkkunen', portfolio: 'Souveraineté technologique, sécurité et démocratie' },
  { id: 'comm-4', name: 'Stéphane Séjourné', portfolio: 'Prospérité et stratégie industrielle' },
  { id: 'comm-5', name: 'Kaja Kallas', portfolio: 'Haute représentante pour les affaires étrangères et la politique de sécurité' },
  { id: 'comm-6', name: 'Roxana Mînzatu', portfolio: 'Droits sociaux et compétences, emplois de qualité et état de préparation' },
  { id: 'comm-7', name: 'Raffaele Fitto', portfolio: 'Cohésion et réformes' },
  
  // Commissaires
  { id: 'comm-8', name: 'Maroš Šefčovič', portfolio: 'Commerce et sécurité économique, Relations interinstitutionnelles et transparence' },
  { id: 'comm-9', name: 'Valdis Dombrovskis', portfolio: 'Économie et productivité, Mise en œuvre et simplification' },
  { id: 'comm-10', name: 'Dubravka Šuica', portfolio: 'Méditerranée' },
  { id: 'comm-11', name: 'Olivér Várhelyi', portfolio: 'Santé et bien-être animal' },
  { id: 'comm-12', name: 'Wopke Hoekstra', portfolio: 'Climat, neutralité carbone et croissance propre' },
  { id: 'comm-13', name: 'Andrius Kubilius', portfolio: 'Défense et espace' },
  { id: 'comm-14', name: 'Marta Kos', portfolio: 'Élargissement' },
  { id: 'comm-15', name: 'Jozef Síkela', portfolio: 'Partenariats internationaux' },
  { id: 'comm-16', name: 'Costas Kadis', portfolio: 'Pêche et océans' },
  { id: 'comm-17', name: 'Maria Luís Albuquerque', portfolio: 'Services financiers et union de l\'épargne et des investissements' },
  { id: 'comm-18', name: 'Hadja Lahbib', portfolio: 'Égalité, État de préparation et gestion des crises' },
  { id: 'comm-19', name: 'Magnus Brunner', portfolio: 'Affaires intérieures et migration' },
  { id: 'comm-20', name: 'Jessika Roswall', portfolio: 'Environnement, résilience en matière d\'eau et économie circulaire compétitive' },
  { id: 'comm-21', name: 'Piotr Serafin', portfolio: 'Budget, lutte anti-fraude et administration publique' },
  { id: 'comm-22', name: 'Dan Jørgensen', portfolio: 'Énergie et logement' },
  { id: 'comm-23', name: 'Ekaterina Zaharieva', portfolio: 'Startups, recherche et innovation' },
  { id: 'comm-24', name: 'Michael McGrath', portfolio: 'Démocratie, justice, état de droit et protection des consommateurs' },
  { id: 'comm-25', name: 'Apostolos Tzitzikostas', portfolio: 'Transport durable et tourisme' },
  { id: 'comm-26', name: 'Christophe Hansen', portfolio: 'Agriculture et alimentation' },
  { id: 'comm-27', name: 'Glenn Micallef', portfolio: 'Équité intergénérationnelle, jeunesse, culture et sport' }
];

async function updateCommissioners() {
  console.log('🔄 Mise à jour des commissaires européens...\n');
  
  try {
    // Sauvegarder dans Supabase KV store
    console.log(`💾 Sauvegarde de ${commissioners.length} commissaires...`);
    
    const { error: updateError } = await supabase
      .from('kv_store')
      .upsert({
        key: 'commissioners',
        value: commissioners
      }, {
        onConflict: 'key'
      });
    
    if (updateError) {
      console.error('❌ Erreur lors de la sauvegarde:', updateError);
      return;
    }
    
    console.log(`\n✅ ${commissioners.length} commissaires mis à jour avec succès !`);
    
    // Vérification
    console.log('\n🔍 Vérification des données sauvegardées...');
    const { data: kvData, error: fetchError } = await supabase
      .from('kv_store')
      .select('*')
      .eq('key', 'commissioners')
      .single();
    
    if (fetchError) {
      console.error('❌ Erreur lors de la vérification:', fetchError);
      return;
    }
    
    if (kvData && Array.isArray(kvData.value)) {
      console.log(`✓ ${kvData.value.length} commissaires trouvés dans la base de données`);
      console.log('\n📋 Liste des commissaires:');
      kvData.value.forEach((comm: any, index: number) => {
        console.log(`   ${index + 1}. ${comm.name} - ${comm.portfolio}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
}

updateCommissioners();
