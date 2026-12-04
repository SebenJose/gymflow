// Texto único para aula sem instrutor, nas listas, no formulário e nos cartões.
export const NO_INSTRUCTOR_TEXT = 'Sem instrutor';

type ClassPlaceSource = {
  room: string | null;
  instructor: { name: string } | null;
};

// Linha curta da aula como no protótipo: "Sala 2 · Rafael". Só o primeiro nome do instrutor,
// para caber nas listas; sem sala (é opcional), fica só o instrutor. Texto só com espaços
// conta como vazio.
export function formatClassPlace({ room, instructor }: ClassPlaceSource): string {
  const instructorName = firstName(instructor) || NO_INSTRUCTOR_TEXT;
  const roomName = room?.trim();
  return roomName ? `${roomName} · ${instructorName}` : instructorName;
}

// Ordem da agenda do aluno no protótipo: "Carlos Lima · Sala 1" (no celular, "Carlos · Sala 1").
export function formatInstructorAndRoom(
  { room, instructor }: ClassPlaceSource,
  isShort: boolean,
): string {
  const name = (isShort ? firstName(instructor) : instructor?.name.trim()) || NO_INSTRUCTOR_TEXT;
  const roomName = room?.trim();
  return roomName ? `${name} · ${roomName}` : name;
}

function firstName(instructor: ClassPlaceSource['instructor']): string | undefined {
  return instructor?.name.trim().split(/\s+/).at(0);
}
