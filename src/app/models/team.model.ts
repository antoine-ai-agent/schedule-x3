export interface Role {
  id: string;
  name: string;
  description?: string;
  active?: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  primaryRole: string; // Role ID
  secondaryRoles?: string[]; // Array of Role IDs
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TeamMemberWithRoles extends TeamMember {
  primaryRoleDetails?: Role;
  secondaryRolesDetails?: Role[];
}
