import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

// Mapping des avatars par genre
const avatarUpdates: Record<string, { gender: 'women' | 'men'; seed: string }> = {
  'staff-1': { gender: 'women', seed: 'nina' },      // Nina Paterson
  'staff-2': { gender: 'women', seed: 'sigrid' },    // Sigrid Johansson
  'staff-3': { gender: 'men', seed: 'yangmao' },     // Yang Mao
  'staff-4': { gender: 'men', seed: 'marco' },       // Marco Bellini
  'staff-5': { gender: 'men', seed: 'hans' },        // Hans Müller
  'staff-6': { gender: 'women', seed: 'carmen' },    // Carmen García
  'staff-7': { gender: 'men', seed: 'piotr' },       // Piotr Kowalski
  'staff-8': { gender: 'women', seed: 'amelie' },    // Amélie Dubois
  'staff-9': { gender: 'women', seed: 'mariana' },   // Mariana Ionescu
  'staff-10': { gender: 'men', seed: 'javier' },     // Javier Martínez
  'staff-11': { gender: 'men', seed: 'klaus' },      // Klaus Weber
  'staff-12': { gender: 'men', seed: 'michael' },    // Michael Schmidt
  'staff-13': { gender: 'women', seed: 'isabella' }, // Isabella Rossi
  'staff-14': { gender: 'women', seed: 'sophie' },   // Sophie Laurent
  'staff-15': { gender: 'women', seed: 'katarzyna' },// Katarzyna Nowak
  'staff-16': { gender: 'women', seed: 'elena' },    // Elena Rodríguez
  'staff-17': { gender: 'men', seed: 'lukas' },      // Lukas Novák
  'staff-18': { gender: 'men', seed: 'cyril' },      // Cyril Dumont
  'staff-19': { gender: 'men', seed: 'andrea' },     // Andrea Bianchi
  'staff-20': { gender: 'women', seed: 'astrid' },   // Astrid Lindgren
  'staff-21': { gender: 'men', seed: 'francois' },   // François Moreau
  'staff-22': { gender: 'women', seed: 'petra' },    // Petra Schneider
  'staff-23': { gender: 'women', seed: 'rochelle' }, // Rochelle Martin
  'staff-24': { gender: 'men', seed: 'viktor' },     // Viktor Petrov
  'staff-25': { gender: 'women', seed: 'lucia' },    // Lucia Fernández
};

async function updateAvatarGenders() {
  console.log('🔄 Mise à jour des avatars selon le genre...\n');
  
  try {
    // 1. Récupérer le personnel
    const { data: kvData, error: fetchError } = await supabase
      .from('kv_store')
      .select('*')
      .eq('key', 'staff')
      .single();
    
    if (fetchError) {
      console.error('❌ Erreur:', fetchError);
      return;
    }
    
    if (!kvData || !Array.isArray(kvData.value)) {
      console.log('⚠️  Aucun personnel trouvé');
      return;
    }
    
    const staff = kvData.value;
    console.log(`📊 ${staff.length} membres trouvés\n`);
    
    // 2. Mettre à jour les avatars
    let updatedCount = 0;
    const updatedStaff = staff.map((member: any) => {
      const avatarInfo = avatarUpdates[member.id];
      
      if (avatarInfo) {
        const newAvatar = `https://randomuser.me/api/portraits/${avatarInfo.gender}/${Math.floor(Math.random() * 99) + 1}.jpg`;
        
        console.log(`  ✓ ${member.name} (${member.id})`);
        console.log(`    Genre: ${avatarInfo.gender === 'women' ? 'Femme' : 'Homme'}`);
        console.log(`    Ancien: ${member.avatar}`);
        console.log(`    Nouveau: ${newAvatar}\n`);
        
        updatedCount++;
        
        return {
          ...member,
          avatar: newAvatar
        };
      }
      
      return member;
    });
    
    if (updatedCount === 0) {
      console.log('ℹ️  Aucun avatar à mettre à jour');
      return;
    }
    
    // 3. Sauvegarder
    console.log(`💾 Sauvegarde de ${updatedCount} avatars mis à jour...`);
    
    const { error: updateError } = await supabase
      .from('kv_store')
      .upsert({
        key: 'staff',
        value: updatedStaff
      }, {
        onConflict: 'key'
      });
    
    if (updateError) {
      console.error('❌ Erreur lors de la sauvegarde:', updateError);
      return;
    }
    
    console.log(`\n✅ ${updatedCount} avatars mis à jour avec succès !`);
    console.log('\n📋 Résumé:');
    console.log(`   - Femmes: ${Object.values(avatarUpdates).filter(a => a.gender === 'women').length}`);
    console.log(`   - Hommes: ${Object.values(avatarUpdates).filter(a => a.gender === 'men').length}`);
    console.log('\n🔄 Rafraîchis la page Team Management pour voir les changements !');
    
  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
}

updateAvatarGenders();
