import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TeamService } from '../../services/team.service';
import { TeamMember, TeamMemberWithRoles, Role } from '../../models/team.model';

type ViewMode = 'list' | 'detail' | 'create' | 'edit' | 'roles';

@Component({
  selector: 'app-team-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './team-page.component.html',
  styleUrl: './team-page.component.scss'
})
export class TeamPageComponent implements OnInit {
  // State
  viewMode = signal<ViewMode>('list');
  searchQuery = signal<string>('');
  selectedMember = signal<TeamMemberWithRoles | null>(null);
  selectedRole = signal<Role | null>(null);
  
  // Data
  teamMembers = signal<TeamMemberWithRoles[]>([]);
  roles = signal<Role[]>([]);
  
  // Form data
  formData = signal<Partial<TeamMember>>({
    name: '',
    email: '',
    phone: '',
    primaryRole: '',
    secondaryRoles: [],
    active: true
  });
  
  roleFormData = signal<Partial<Role>>({
    name: '',
    description: '',
    active: true
  });
  
  // UI state
  showRoleManager = signal<boolean>(false);
  isResourcesExpanded = signal<boolean>(true);
  
  // Computed
  filteredMembers = computed(() => {
    const members = this.teamMembers();
    const query = this.searchQuery().toLowerCase();
    
    if (!query) return members;
    
    return members.filter(m => 
      m.name.toLowerCase().includes(query) ||
      m.email.toLowerCase().includes(query) ||
      m.primaryRoleDetails?.name.toLowerCase().includes(query)
    );
  });
  
  activeMembers = computed(() => 
    this.filteredMembers().filter(m => m.active)
  );
  
  inactiveMembers = computed(() => 
    this.filteredMembers().filter(m => !m.active)
  );

  constructor(private teamService: TeamService) {}

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    try {
      const [members, roles] = await Promise.all([
        this.teamService.getTeamMembers(),
        this.teamService.getRoles()
      ]);
      this.teamMembers.set(members);
      this.roles.set(roles);
    } catch (error) {
      console.error('Error loading team data:', error);
    }
  }

  // View navigation
  showList() {
    this.viewMode.set('list');
    this.selectedMember.set(null);
  }

  showDetail(member: TeamMemberWithRoles) {
    this.selectedMember.set(member);
    this.viewMode.set('detail');
  }

  showCreateForm() {
    this.formData.set({
      name: '',
      email: '',
      phone: '',
      primaryRole: '',
      secondaryRoles: [],
      active: true
    });
    this.viewMode.set('create');
  }

  showEditForm(member: TeamMemberWithRoles) {
    this.selectedMember.set(member);
    this.formData.set({
      name: member.name,
      email: member.email,
      phone: member.phone,
      primaryRole: member.primaryRole,
      secondaryRoles: member.secondaryRoles || [],
      active: member.active
    });
    this.viewMode.set('edit');
  }

  // Team member CRUD
  async createMember() {
    try {
      const data = this.formData();
      if (!data.name || !data.email || !data.primaryRole) {
        alert('Please fill in all required fields');
        return;
      }

      await this.teamService.createTeamMember(data as Omit<TeamMember, 'id'>);
      await this.loadData();
      this.showList();
    } catch (error) {
      console.error('Error creating member:', error);
      alert('Failed to create team member');
    }
  }

  async updateMember() {
    try {
      const member = this.selectedMember();
      if (!member) return;

      const data = this.formData();
      await this.teamService.updateTeamMember(member.id, data);
      await this.loadData();
      this.showList();
    } catch (error) {
      console.error('Error updating member:', error);
      alert('Failed to update team member');
    }
  }

  async deleteMember(id: string) {
    if (!confirm('Are you sure you want to delete this team member?')) return;

    try {
      await this.teamService.deleteTeamMember(id);
      await this.loadData();
      this.showList();
    } catch (error) {
      console.error('Error deleting member:', error);
      alert('Failed to delete team member');
    }
  }

  // Role management
  toggleRoleManager() {
    this.showRoleManager.update(v => !v);
  }

  showRoleForm(role?: Role) {
    if (role) {
      this.selectedRole.set(role);
      this.roleFormData.set({
        name: role.name,
        description: role.description,
        active: role.active
      });
    } else {
      this.selectedRole.set(null);
      this.roleFormData.set({
        name: '',
        description: '',
        active: true
      });
    }
  }

  async saveRole() {
    try {
      const data = this.roleFormData();
      if (!data.name) {
        alert('Please enter a role name');
        return;
      }

      const role = this.selectedRole();
      if (role) {
        await this.teamService.updateRole(role.id, data);
      } else {
        await this.teamService.createRole(data as Omit<Role, 'id'>);
      }

      await this.loadData();
      this.selectedRole.set(null);
    } catch (error) {
      console.error('Error saving role:', error);
      alert('Failed to save role');
    }
  }

  async deleteRole(id: string) {
    if (!confirm('Are you sure you want to delete this role?')) return;

    try {
      await this.teamService.deleteRole(id);
      await this.loadData();
    } catch (error) {
      console.error('Error deleting role:', error);
      alert('Failed to delete role');
    }
  }

  // Secondary roles management
  toggleSecondaryRole(roleId: string) {
    const current = this.formData().secondaryRoles || [];
    const updated = current.includes(roleId)
      ? current.filter(id => id !== roleId)
      : [...current, roleId];
    
    this.formData.update(data => ({ ...data, secondaryRoles: updated }));
  }

  isSecondaryRoleSelected(roleId: string): boolean {
    return this.formData().secondaryRoles?.includes(roleId) || false;
  }

  // Helpers
  getRoleName(roleId: string): string {
    return this.roles().find(r => r.id === roleId)?.name || 'Unknown';
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  toggleResourcesExpanded() {
    this.isResourcesExpanded.update(v => !v);
  }

  // Form update methods for template binding
  updateFormName(value: string) {
    this.formData.update(d => ({ ...d, name: value }));
  }

  updateFormEmail(value: string) {
    this.formData.update(d => ({ ...d, email: value }));
  }

  updateFormPhone(value: string) {
    this.formData.update(d => ({ ...d, phone: value }));
  }

  updateFormActive(value: boolean) {
    this.formData.update(d => ({ ...d, active: value }));
  }

  updateFormPrimaryRole(value: string) {
    this.formData.update(d => ({ ...d, primaryRole: value }));
  }

  updateRoleFormName(value: string) {
    this.roleFormData.update(d => ({ ...d, name: value }));
  }

  updateRoleFormDescription(value: string) {
    this.roleFormData.update(d => ({ ...d, description: value }));
  }

  // Avatar management
  onAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      
      reader.onload = (e: ProgressEvent<FileReader>) => {
        const result = e.target?.result as string;
        this.formData.update(d => ({ ...d, avatar: result }));
      };
      
      reader.readAsDataURL(file);
    }
  }

  removeAvatar() {
    this.formData.update(d => ({ ...d, avatar: undefined }));
  }
}
