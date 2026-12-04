import { describe, expect, it } from 'vitest';
import { NAV_ITEMS, findActiveNavItem, getAllowedRoles } from './nav-config';

const USERS_HREF = '/admin/usuarios';
const SAMPLE_UUID = '4c36b5cd-2a54-41a2-bf86-68f48e592e8c';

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

describe('nav-config: ordem e rótulos do menu', () => {
  // "Unidades" não está no protótipo (A5): fica entre Aulas e Usuários.
  it('ordena o menu do admin como o protótipo: Aulas antes de Usuários', () => {
    expect(NAV_ITEMS.admin.map((item) => item.label)).toEqual([
      'Visão geral',
      'Planos',
      'Matrículas',
      'Aulas',
      'Unidades',
      'Usuários',
      'Perfil',
    ]);
  });

  it('usa o título completo do protótipo na folha do breadcrumb', () => {
    expect(NAV_ITEMS.admin.find((item) => item.href === '/admin/planos')?.title).toBe(
      'Gestão de planos',
    );
    expect(NAV_ITEMS.student.find((item) => item.href === '/aulas')?.title).toBe('Aulas coletivas');
  });

  it('não há rota /sem-permissao no menu nem nas regras de acesso', () => {
    const allItems = Object.values(NAV_ITEMS).flat();
    expect(allItems.some((item) => item.href.includes('sem-permissao'))).toBe(false);
    expect(getAllowedRoles('/sem-permissao')).toEqual([]);
  });
});

describe('nav-config: Unidades do admin', () => {
  it('libera /admin/unidades só para admin e marca "Unidades" como ativo', () => {
    expect(getAllowedRoles('/admin/unidades')).toEqual(['admin']);
    expect(findActiveNavItem(NAV_ITEMS.admin, '/admin/unidades')?.label).toBe('Unidades');
  });
});

describe('nav-config: itens ativos', () => {
  it('mantém "Alunos" ativo em fichas do instrutor', () => {
    const label = (pathname: string): string | undefined =>
      findActiveNavItem(NAV_ITEMS.instructor, pathname)?.label;

    expect(label('/instrutor/fichas/nova')).toBe('Alunos');
    expect(label(`/instrutor/fichas/${SAMPLE_UUID}`)).toBe('Alunos');
    expect(label(`/instrutor/alunos/${SAMPLE_UUID}`)).toBe('Alunos');
  });

  it('marca "Aulas" em /equipe/aulas para instrutor e admin', () => {
    expect(findActiveNavItem(NAV_ITEMS.instructor, '/equipe/aulas')?.label).toBe('Aulas');
    expect(findActiveNavItem(NAV_ITEMS.admin, '/equipe/aulas')?.label).toBe('Aulas');
  });

  it('marca só "Planos" em /admin/planos', () => {
    expect(findActiveNavItem(NAV_ITEMS.admin, '/admin/planos')?.label).toBe('Planos');
  });

  it('não marca nenhum item fora das rotas do papel', () => {
    expect(findActiveNavItem(NAV_ITEMS.instructor, '/admin')).toBeUndefined();
  });
});

describe('nav-config: barra inferior do aluno', () => {
  it('tem exatamente 5 itens e só no aluno', () => {
    const bottom = NAV_ITEMS.student.filter((item) => item.inBottomBar);
    expect(bottom.map((item) => item.tabLabel ?? item.label)).toEqual([
      'Início',
      'Treinos',
      'Aulas',
      'Histórico',
      'Perfil',
    ]);
    expect(NAV_ITEMS.instructor.some((item) => item.inBottomBar)).toBe(false);
    expect(NAV_ITEMS.admin.some((item) => item.inBottomBar)).toBe(false);
  });

  it('deixa "Planos" fora da barra, como o protótipo', () => {
    expect(NAV_ITEMS.student.find((item) => item.href === '/planos')?.inBottomBar).toBeUndefined();
  });
});
