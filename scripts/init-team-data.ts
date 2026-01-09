import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ozegxrpvndjieeppkhyp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZWd4cnB2bmRqaWVlcHBraHlwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTc4OTEzNywiZXhwIjoyMDgxMzY1MTM3fQ.3L8EQl36s1flqh2hQZsSFjZrF9ykOOp87hb7n0NULKA';

const supabase = createClient(supabaseUrl, supabaseKey);

// Nouveaux rôles selon les spécifications
const roles = [
  { id: 'role-1', name: 'Photographer', description: 'Photography specialist', active: true },
  { id: 'role-2', name: 'Cameraman', description: 'Camera operator', active: true },
  { id: 'role-3', name: 'Director', description: 'Production director', active: true },
  { id: 'role-4', name: 'Makeup', description: 'Makeup artist', active: true },
  { id: 'role-5', name: 'Lighting Engineer', description: 'Lighting specialist', active: true },
  { id: 'role-6', name: 'Sound Engineer', description: 'Audio specialist', active: true },
  { id: 'role-7', name: 'Editor', description: 'Video editor', active: true },
  { id: 'role-8', name: 'Assistant', description: 'Production assistant', active: true }
];

// 25 membres d'équipe avec noms européens variés
const staff = [
  // 8 Photographes
  { id: 'staff-1', name: 'Nina Paterson', role: 'Photographer', email: 'nina.paterson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=nina', active: true, primaryRole: 'role-1', secondaryRoles: [] },
  { id: 'staff-2', name: 'Sigrid Johansson', role: 'Photographer', email: 'sigrid.johansson@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=sigrid', active: true, primaryRole: 'role-1', secondaryRoles: [] },
  { id: 'staff-3', name: 'Yang Mao', role: 'Photographer', email: 'yang.mao@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=yangmao', active: true, primaryRole: 'role-1', secondaryRoles: [] },
  { id: 'staff-4', name: 'Marco Bellini', role: 'Photographer', email: 'marco.bellini@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=marco', active: true, primaryRole: 'role-1', secondaryRoles: [] },
  { id: 'staff-5', name: 'Hans Müller', role: 'Photographer', email: 'hans.mueller@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=hans', active: true, primaryRole: 'role-1', secondaryRoles: [] },
  { id: 'staff-6', name: 'Carmen García', role: 'Photographer', email: 'carmen.garcia@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=carmen', active: true, primaryRole: 'role-1', secondaryRoles: [] },
  { id: 'staff-7', name: 'Piotr Kowalski', role: 'Photographer', email: 'piotr.kowalski@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=piotr', active: true, primaryRole: 'role-1', secondaryRoles: [] },
  { id: 'staff-8', name: 'Amélie Dubois', role: 'Photographer', email: 'amelie.dubois@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=amelie', active: true, primaryRole: 'role-1', secondaryRoles: [] },
  
  // 3 Cameramen
  { id: 'staff-9', name: 'Mariana Ionescu', role: 'Cameraman', email: 'mariana.ionescu@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=mariana', active: true, primaryRole: 'role-2', secondaryRoles: [] },
  { id: 'staff-10', name: 'Javier Martínez', role: 'Cameraman', email: 'javier.martinez@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=javier', active: true, primaryRole: 'role-2', secondaryRoles: [] },
  { id: 'staff-11', name: 'Klaus Weber', role: 'Cameraman', email: 'klaus.weber@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=klaus', active: true, primaryRole: 'role-2', secondaryRoles: [] },
  
  // 2 Directors
  { id: 'staff-12', name: 'Michael Schmidt', role: 'Director', email: 'michael.schmidt@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=michael', active: true, primaryRole: 'role-3', secondaryRoles: [] },
  { id: 'staff-13', name: 'Isabella Rossi', role: 'Director', email: 'isabella.rossi@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=isabella', active: true, primaryRole: 'role-3', secondaryRoles: [] },
  
  // 2 Makeup Artists
  { id: 'staff-14', name: 'Sophie Laurent', role: 'Makeup', email: 'sophie.laurent@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=sophie', active: true, primaryRole: 'role-4', secondaryRoles: [] },
  { id: 'staff-15', name: 'Katarzyna Nowak', role: 'Makeup', email: 'katarzyna.nowak@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=katarzyna', active: true, primaryRole: 'role-4', secondaryRoles: [] },
  
  // 2 Lighting Engineers
  { id: 'staff-16', name: 'Elena Rodríguez', role: 'Lighting Engineer', email: 'elena.rodriguez@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=elena', active: true, primaryRole: 'role-5', secondaryRoles: [] },
  { id: 'staff-17', name: 'Lukas Novák', role: 'Lighting Engineer', email: 'lukas.novak@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=lukas', active: true, primaryRole: 'role-5', secondaryRoles: [] },
  
  // 2 Sound Engineers
  { id: 'staff-18', name: 'Cyril Dumont', role: 'Sound Engineer', email: 'cyril.dumont@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=cyril', active: true, primaryRole: 'role-6', secondaryRoles: [] },
  { id: 'staff-19', name: 'Andrea Bianchi', role: 'Sound Engineer', email: 'andrea.bianchi@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=andrea', active: true, primaryRole: 'role-6', secondaryRoles: [] },
  
  // 3 Editors
  { id: 'staff-20', name: 'Astrid Lindgren', role: 'Editor', email: 'astrid.lindgren@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=astrid', active: true, primaryRole: 'role-7', secondaryRoles: [] },
  { id: 'staff-21', name: 'François Moreau', role: 'Editor', email: 'francois.moreau@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=francois', active: true, primaryRole: 'role-7', secondaryRoles: [] },
  { id: 'staff-22', name: 'Petra Schneider', role: 'Editor', email: 'petra.schneider@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=petra', active: true, primaryRole: 'role-7', secondaryRoles: [] },
  
  // 3 Assistants
  { id: 'staff-23', name: 'Rochelle Martin', role: 'Assistant', email: 'rochelle.martin@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=rochelle', active: true, primaryRole: 'role-8', secondaryRoles: [] },
  { id: 'staff-24', name: 'Viktor Petrov', role: 'Assistant', email: 'viktor.petrov@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=viktor', active: true, primaryRole: 'role-8', secondaryRoles: [] },
  { id: 'staff-25', name: 'Lucia Fernández', role: 'Assistant', email: 'lucia.fernandez@ec.europa.eu', avatar: 'https://i.pravatar.cc/150?u=lucia', active: true, primaryRole: 'role-8', secondaryRoles: [] }
];

async function initializeTeamData() {
  console.log('🚀 Initialisation des données Team...');
  
  try {
    // 1. Sauvegarder les rôles
    console.log('📝 Création des rôles...');
    const { data: rolesData, error: rolesError } = await supabase
      .from('kv_store')
      .upsert({
        key: 'roles',
        value: roles
      }, {
        onConflict: 'key'
      })
      .select();
    
    if (rolesError) {
      console.error('❌ Erreur lors de la création des rôles:', rolesError);
    } else {
      console.log('✅ 8 rôles créés avec succès');
      console.log('Données:', rolesData);
    }
    
    // 2. Sauvegarder le staff
    console.log('👥 Création des membres d\'équipe...');
    const { data: staffData, error: staffError } = await supabase
      .from('kv_store')
      .upsert({
        key: 'staff',
        value: staff
      }, {
        onConflict: 'key'
      })
      .select();
    
    if (staffError) {
      console.error('❌ Erreur lors de la création du staff:', staffError);
    } else {
      console.log('✅ 25 membres d\'équipe créés avec succès');
      console.log('Données:', staffData);
      console.log('   - 8 Photographes');
      console.log('   - 3 Cameramen');
      console.log('   - 2 Directors');
      console.log('   - 2 Makeup Artists');
      console.log('   - 2 Lighting Engineers');
      console.log('   - 2 Sound Engineers');
      console.log('   - 3 Editors');
      console.log('   - 3 Assistants');
    }
    
    // 3. Vérifier les données
    console.log('\n🔍 Vérification des données...');
    const { data: checkStaff, error: checkError } = await supabase
      .from('kv_store')
      .select('*')
      .eq('key', 'staff')
      .single();
    
    if (checkError) {
      console.error('❌ Erreur lors de la vérification:', checkError);
    } else {
      console.log('Staff dans la DB:', checkStaff);
      console.log('Nombre de membres:', Array.isArray(checkStaff.value) ? checkStaff.value.length : 'N/A');
    }
    
    console.log('\n🎉 Initialisation terminée !');
    console.log('Rafraîchis la page pour voir les nouvelles données.');
    
  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
}

// Exécuter le script
initializeTeamData();
