import { Injectable } from '@angular/core';
import { TeamMember, TeamMemberWithRoles, Role } from '../models/team.model';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  constructor(private supabase: SupabaseService) {}

  // Team Members CRUD
  async getTeamMembers(): Promise<TeamMemberWithRoles[]> {
    const staff = await this.supabase.getStaff();
    const roles = await this.getRoles();
    
    return staff.map((member: any) => {
      const primaryRole = roles.find(r => r.name === member.role);
      return {
        id: member.id,
        name: member.name,
        email: member.email,
        phone: member.phone,
        avatar: member.avatar,
        primaryRole: primaryRole?.id || '',
        secondaryRoles: member.secondaryRoles || [],
        active: member.active !== false,
        primaryRoleDetails: primaryRole,
        secondaryRolesDetails: member.secondaryRoles?.map((roleId: string) => 
          roles.find(r => r.id === roleId)
        ).filter((r: Role | undefined): r is Role => r !== undefined) || []
      };
    });
  }

  async getTeamMemberById(id: string): Promise<TeamMemberWithRoles | null> {
    const members = await this.getTeamMembers();
    return members.find(m => m.id === id) || null;
  }

  async createTeamMember(member: Omit<TeamMember, 'id'>): Promise<TeamMember> {
    const staff = await this.supabase.getStaff();
    const roles = await this.getRoles();
    
    const primaryRole = roles.find(r => r.id === member.primaryRole);
    
    const newMember = {
      id: `staff-${Date.now()}`,
      name: member.name,
      email: member.email,
      phone: member.phone,
      avatar: member.avatar || `https://i.pravatar.cc/150?u=${encodeURIComponent(member.email)}`,
      role: primaryRole?.name || '',
      secondaryRoles: member.secondaryRoles || [],
      active: member.active !== false
    };
    
    const updatedStaff = [...staff, newMember];
    await (this.supabase as any).saveCollection('staff', updatedStaff);
    
    return {
      ...newMember,
      primaryRole: member.primaryRole
    };
  }

  async updateTeamMember(id: string, updates: Partial<TeamMember>): Promise<TeamMember | null> {
    const staff = await this.supabase.getStaff();
    const roles = await this.getRoles();
    
    const index = staff.findIndex((m: any) => m.id === id);
    if (index === -1) return null;
    
    const primaryRole = updates.primaryRole ? roles.find(r => r.id === updates.primaryRole) : null;
    
    const updatedMember = {
      ...staff[index],
      ...updates,
      role: primaryRole ? primaryRole.name : staff[index].role
    };
    
    staff[index] = updatedMember;
    await (this.supabase as any).saveCollection('staff', staff);
    
    return {
      ...updatedMember,
      primaryRole: updates.primaryRole || staff[index].primaryRole
    };
  }

  async deleteTeamMember(id: string): Promise<boolean> {
    const staff = await this.supabase.getStaff();
    const filteredStaff = staff.filter((m: any) => m.id !== id);
    
    if (filteredStaff.length === staff.length) return false;
    
    await (this.supabase as any).saveCollection('staff', filteredStaff);
    return true;
  }

  // Roles CRUD
  async getRoles(): Promise<Role[]> {
    const roles = await this.supabase.getRoles();
    return roles.map((r: any) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      active: r.active !== false
    }));
  }

  async getRoleById(id: string): Promise<Role | null> {
    const roles = await this.getRoles();
    return roles.find(r => r.id === id) || null;
  }

  async createRole(role: Omit<Role, 'id'>): Promise<Role> {
    const roles = await this.supabase.getRoles();
    
    const newRole = {
      id: `role-${Date.now()}`,
      name: role.name,
      description: role.description,
      active: role.active !== false
    };
    
    const updatedRoles = [...roles, newRole];
    await (this.supabase as any).saveCollection('roles', updatedRoles);
    
    return newRole;
  }

  async updateRole(id: string, updates: Partial<Role>): Promise<Role | null> {
    const roles = await this.supabase.getRoles();
    const index = roles.findIndex((r: any) => r.id === id);
    
    if (index === -1) return null;
    
    const updatedRole = {
      ...roles[index],
      ...updates
    };
    
    roles[index] = updatedRole;
    await (this.supabase as any).saveCollection('roles', roles);
    
    return updatedRole;
  }

  async deleteRole(id: string): Promise<boolean> {
    const roles = await this.supabase.getRoles();
    const filteredRoles = roles.filter((r: any) => r.id !== id);
    
    if (filteredRoles.length === roles.length) return false;
    
    await (this.supabase as any).saveCollection('roles', filteredRoles);
    return true;
  }

  // Search and filter helpers
  searchMembers(members: TeamMemberWithRoles[], query: string): TeamMemberWithRoles[] {
    if (!query.trim()) return members;
    
    const lowerQuery = query.toLowerCase();
    return members.filter(member => 
      member.name.toLowerCase().includes(lowerQuery) ||
      member.email.toLowerCase().includes(lowerQuery) ||
      member.primaryRoleDetails?.name.toLowerCase().includes(lowerQuery)
    );
  }

  filterByRole(members: TeamMemberWithRoles[], roleId: string): TeamMemberWithRoles[] {
    return members.filter(member => 
      member.primaryRole === roleId || 
      member.secondaryRoles?.includes(roleId)
    );
  }

  // Get members by role name (for calendar integration)
  async getMembersByRoleName(roleName: string): Promise<TeamMemberWithRoles[]> {
    const members = await this.getTeamMembers();
    const roles = await this.getRoles();
    
    const role = roles.find(r => r.name.toLowerCase() === roleName.toLowerCase());
    if (!role) return [];
    
    return members.filter(member => 
      member.primaryRole === role.id && member.active
    );
  }

  // Get photographers specifically (for Photo mode in calendar)
  async getPhotographers(): Promise<TeamMemberWithRoles[]> {
    return this.getMembersByRoleName('Photographer');
  }

  // Get cameramen specifically (for Video mode in calendar)
  async getCameramen(): Promise<TeamMemberWithRoles[]> {
    return this.getMembersByRoleName('Cameraman');
  }

  filterByStatus(members: TeamMemberWithRoles[], active: boolean): TeamMemberWithRoles[] {
    return members.filter(m => m.active === active);
  }
}
