import { describe, expect, it } from 'vitest';
import { NAV_ITEMS, findActiveNavItem, getAllowedRoles } from './nav-config';

const USERS_HREF = '/admin/usuarios';

describe('nav-config: Usuários do admin', () => {
  // Sem regra própria em ROUTE_ACCESS: o prefixo /admin já restringe ao admin.
  it('libera /admin/usuarios só para admin', () => {
    expect(getAllowedRoles(USERS_HREF)).toEqual(['admin']);
  });

  it('nega /admin/usuarios a aluno e instrutor', () => {
    const allowed = getAllowedRoles(USERS_HREF);
    expect(allowed).not.toContain('student');
    expect(allowed).not.toContain('instructor');
  });

  it('mostra "Usuários" só no menu do admin', () => {
    const adminItem = NAV_ITEMS.admin.find((item) => item.href === USERS_HREF);
    expect(adminItem?.label).toBe('Usuários');
    expect(NAV_ITEMS.student.some((item) => item.href === USERS_HREF)).toBe(false);
    expect(NAV_ITEMS.instructor.some((item) => item.href === USERS_HREF)).toBe(false);
  });

  it('marca "Usuários" como ativo em /admin/usuarios, não "Visão geral"', () => {
    expect(findActiveNavItem(NAV_ITEMS.admin, USERS_HREF)?.label).toBe('Usuários');
  });
});
