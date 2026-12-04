'use client';

import { useEffect, useRef, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useAsync } from '@/lib/use-async';
import { useSessionStore } from '@/stores/session-store';
import type { GymClass } from '../schemas/class-schema';
import type { Instructor } from '../schemas/instructor-schema';
import type { UnitOption } from '../schemas/unit-schema';
import { listMyUnits, listUnits } from '../services/classes-staff-service';
import { instructorOptionsFor, isInstructorAllowed } from '../utils/class-form-values';
import { useClassDeletion, type UseClassDeletionResult } from './use-class-deletion';
import { useClassForm, type UseClassFormResult } from './use-class-form';
import { useUnitInstructors } from './use-unit-instructors';
import { ALL_UNITS, useStaffWeek, type UseStaffWeekResult } from './use-staff-week';

export type UseClassesStaffResult = {
  week: UseStaffWeekResult;
  // Quem atua na unidade escolhida no formulário (e o instrutor atual da aula em edição).
  instructors: readonly Instructor[];
  // Definido quando a lista da unidade falhou: tenta de novo.
  retryInstructors: (() => void) | undefined;
  // A lista da unidade nova ainda não chegou e o instrutor escolhido pode não atuar nela: o
  // "Salvar" espera, em vez de mandar à API uma combinação que ela recusaria. Se a lista falhou,
  // não trava: a API confere e o erro aparece no diálogo.
  isCheckingInstructor: boolean;
  // Admin escolhe entre todas as unidades ativas; o instrutor, entre as unidades em que atua.
  units: readonly UnitOption[];
  // Definido quando as unidades não carregaram: tenta de novo.
  reloadUnits: (() => void) | undefined;
  // O instrutor que cria aula sem escolher ninguém vira o instrutor dela (regra da API).
  isInstructor: boolean;
  form: UseClassFormResult;
  deletion: UseClassDeletionResult;
  rosterTarget: GymClass | undefined;
  openCreate: () => void;
  openRoster: (gymClass: GymClass) => void;
  closeRoster: () => void;
};

// Compõe a semana, as opções do formulário, o formulário, a exclusão e a aula aberta no roster.
export function useClassesStaff(): UseClassesStaffResult {
  const isInstructor = useSessionStore((state) => state.user?.role === 'instructor');
  const week = useStaffWeek();
  const units = useAsync(isInstructor ? listMyUnits : listUnits);
  const form = useClassForm(week.reload);
  const { instructors, retryInstructors, isCheckingInstructor } = useFormInstructors(form);
  const deletion = useClassDeletion(week.reload);
  const [rosterTarget, setRosterTarget] = useState<GymClass | undefined>(undefined);
  const unitOptions = units.data ?? [];

  // A aula nova já vem na unidade filtrada; sem filtro, na primeira da lista (a padrão, quando
  // o instrutor atua nela; senão, a primeira ativa dele).
  const openCreate = (): void => {
    const unitId = week.unitId === ALL_UNITS ? unitOptions[0]?.id : week.unitId;
    form.openCreate({ unitId: unitId ?? '' });
  };

  return {
    week,
    instructors,
    retryInstructors,
    isCheckingInstructor,
    units: unitOptions,
    reloadUnits: units.error === undefined ? undefined : units.reload,
    isInstructor,
    form,
    deletion,
    rosterTarget,
    openCreate,
    openRoster: setRosterTarget,
    closeRoster: () => setRosterTarget(undefined),
  };
}

type FormInstructors = Pick<
  UseClassesStaffResult,
  'instructors' | 'retryInstructors' | 'isCheckingInstructor'
>;

// O instrutor escolhido sai quando a unidade muda para uma em que ele não atua (a API recusaria).
// O da aula em edição continua na unidade original, mesmo sem vínculo: a aula já era dele.
function useFormInstructors({ form, editingClass, isOpen }: UseClassFormResult): FormInstructors {
  const [unitId, instructorId] = useWatch({
    control: form.control,
    name: ['unitId', 'instructorId'],
  });
  const {
    instructors: unitInstructors,
    hasFailed,
    retry,
    findKnown,
  } = useUnitInstructors(unitId, isOpen);
  const original = editingClass?.unit.id === unitId ? (editingClass.instructor ?? null) : null;
  // Enquanto a lista da unidade nova carrega, o escolhido continua como opção: sem ela, o select
  // mostraria "Sem instrutor" e não voltaria sozinho quando a lista chegasse.
  const pending = unitInstructors === undefined ? (findKnown(instructorId) ?? null) : null;
  const options = instructorOptionsFor(
    instructorOptionsFor(unitInstructors ?? [], original),
    pending,
  );

  // Instrutor tirado ao trocar de unidade: volta só se a unidade de onde ele saiu for escolhida de
  // novo. Escolher outro instrutor desfaz.
  const [units, setUnits] = useState({ current: unitId, previous: unitId });
  if (units.current !== unitId) setUnits({ current: unitId, previous: units.current });
  const cleared = useRef<{ instructorId: string; fromUnitId: string } | undefined>(undefined);
  useEffect(() => {
    if (instructorId !== '') cleared.current = undefined;
  }, [instructorId]);
  useEffect(() => {
    if (!isOpen) cleared.current = undefined;
  }, [isOpen]);

  // Só mexe com a lista da unidade em mãos: trocar de unidade e voltar não pode tirar um
  // instrutor que atua nas duas.
  useEffect(() => {
    if (unitInstructors === undefined) return;
    const selected = form.getValues('instructorId');
    if (!isInstructorAllowed(selected, unitInstructors, original?.id)) {
      form.setValue('instructorId', '');
      cleared.current = { instructorId: selected, fromUnitId: units.previous };
      return;
    }
    const previous = cleared.current;
    if (selected === '' && previous?.fromUnitId === unitId) {
      form.setValue('instructorId', previous.instructorId);
    }
  }, [form, unitInstructors, unitId, units.previous, original?.id]);

  // O select é ligado por register: quando a opção do escolhido some e volta, o navegador não a
  // marca de novo sozinho. Reaplica o valor do formulário sempre que as opções mudam.
  const optionIds = options.map((instructor) => instructor.id).join(',');
  useEffect(() => {
    form.setValue('instructorId', form.getValues('instructorId'));
  }, [form, optionIds]);

  return {
    instructors: options,
    retryInstructors: hasFailed ? retry : undefined,
    isCheckingInstructor:
      !hasFailed &&
      unitInstructors === undefined &&
      instructorId !== '' &&
      instructorId !== original?.id,
  };
}
