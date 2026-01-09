import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

// Mapping des anciennes ressources photo vers les nouveaux photographes
const resourceMapping: Record<string, string> = {
  'photo-1': 'staff-1',  // Nina Paterson
  'photo-2': 'staff-2',  // Sigrid Johansson
  'photo-3': 'staff-3',  // Yang Mao
  'photo-4': 'staff-4',  // Marco Bellini
  'photo-5': 'staff-5',  // Hans Müller
  'photo-6': 'staff-6',  // Carmen García
};

async function migrateEvents() {
  console.log('🔄 Migration des événements vers les nouveaux photographes...\n');
  
  try {
    // 1. Récupérer tous les événements
    const { data: kvData, error: fetchError } = await supabase
      .from('kv_store')
      .select('*')
      .eq('key', 'events')
      .single();
    
    if (fetchError) {
      console.error('❌ Erreur lors de la récupération des événements:', fetchError);
      return;
    }
    
    if (!kvData || !Array.isArray(kvData.value)) {
      console.log('⚠️  Aucun événement trouvé dans la base de données');
      return;
    }
    
    const events = kvData.value;
    console.log(`📊 ${events.length} événements trouvés\n`);
    
    // 2. Migrer les événements photo
    let migratedCount = 0;
    const updatedEvents = events.map((event: any) => {
      // Vérifier si c'est un événement photo avec une ancienne ressource
      if (event.eventType === 'photo' && resourceMapping[event.resourceId]) {
        const oldResourceId = event.resourceId;
        const newResourceId = resourceMapping[oldResourceId];
        
        console.log(`  ✓ Migration: ${event.title || event.id}`);
        console.log(`    ${oldResourceId} → ${newResourceId}`);
        
        migratedCount++;
        
        return {
          ...event,
          resourceId: newResourceId
        };
      }
      
      return event;
    });
    
    if (migratedCount === 0) {
      console.log('ℹ️  Aucun événement à migrer (tous déjà à jour)');
      return;
    }
    
    // 3. Sauvegarder les événements mis à jour
    console.log(`\n💾 Sauvegarde de ${migratedCount} événements migrés...`);
    
    const { error: updateError } = await supabase
      .from('kv_store')
      .upsert({
        key: 'events',
        value: updatedEvents
      }, {
        onConflict: 'key'
      });
    
    if (updateError) {
      console.error('❌ Erreur lors de la sauvegarde:', updateError);
      return;
    }
    
    console.log(`\n✅ Migration terminée avec succès !`);
    console.log(`   ${migratedCount} événements photo migrés vers les nouveaux photographes`);
    console.log('\n📋 Mapping utilisé:');
    Object.entries(resourceMapping).forEach(([old, newId]) => {
      const photographerNames = [
        'Nina Paterson',
        'Sigrid Johansson',
        'Yang Mao',
        'Marco Bellini',
        'Hans Müller',
        'Carmen García'
      ];
      const index = parseInt(old.split('-')[1]) - 1;
      console.log(`   ${old} → ${newId} (${photographerNames[index]})`);
    });
    
    console.log('\n🔄 Rafraîchis le calendrier pour voir les événements !');
    
  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
}

// Exécuter la migration
migrateEvents();
