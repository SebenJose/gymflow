export const USER_ROLES = ['student', 'instructor', 'admin'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_HOME: Record<UserRole, string> = {
  student: '/inicio',
  instructor: '/instrutor/alunos',
  admin: '/admin',
};

export const ROLE_LABEL: Record<UserRole, string> = {
  student: 'Aluno',
  instructor: 'Instrutor',
  admin: 'Administrador',
};
