type ClassPlaceSource = {
  room: string | null;
  instructor: { name: string } | null;
};

const NO_INSTRUCTOR_TEXT = 'Sem instrutor';

// Linha curta da aula como no protótipo: "Sala 2 · Rafael". Só o primeiro nome do instrutor,
// para caber nas listas; sem sala (é opcional), fica só o instrutor.
export function formatClassPlace({ room, instructor }: ClassPlaceSource): string {
  const instructorName = instructor?.name.trim().split(/\s+/).at(0) ?? NO_INSTRUCTOR_TEXT;
  return room === null ? instructorName : `${room} · ${instructorName}`;
}
