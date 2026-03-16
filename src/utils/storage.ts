import { CharacterData, DEFAULT_CHARACTER } from '../types';


const STORAGE_KEY = 'daggerheart_characters';
const ACTIVE_KEY = 'daggerheart_active_character';

export interface SavedCharacter {
  id: string;
  data: CharacterData;
  savedAt: number;
}

export function loadCharacters(): SavedCharacter[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedCharacter[];
  } catch {
    return [];
  }
}

export function saveCharacter(character: CharacterData, existingId?: string): SavedCharacter {
  const characters = loadCharacters();
  const id = existingId || Date.now().toString();
  const saved: SavedCharacter = { id, data: character, savedAt: Date.now() };

  const idx = characters.findIndex(c => c.id === id);
  if (idx >= 0) {
    characters[idx] = saved;
  } else {
    characters.push(saved);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
  setActiveCharacterId(id);
  return saved;
}

export function deleteCharacter(id: string): void {
  const characters = loadCharacters().filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
  if (getActiveCharacterId() === id) {
    localStorage.removeItem(ACTIVE_KEY);
  }
}

export function getActiveCharacterId(): string | null {
  return localStorage.getItem(ACTIVE_KEY);
}

export function setActiveCharacterId(id: string): void {
  localStorage.setItem(ACTIVE_KEY, id);
}

export function migrateCharacter(data: CharacterData): CharacterData {
  // Merge top-level with defaults
  const merged: CharacterData = { ...DEFAULT_CHARACTER, ...data };
  // Migrate weapons: add missing fields
  merged.weapons = (merged.weapons || []).map(w => {
    const base = { isCustom: false, range: 'Ближний (вплотную)', note: '', attackHint: '' };
    return { ...base, ...w };
  });
  // Migrate customClasses: old format was string[], new is {name, subclasses}[]
  if (!merged.customClasses) {
    merged.customClasses = [];
  } else {
    merged.customClasses = (merged.customClasses as unknown[]).map(c => {
      if (typeof c === 'string') return { name: c, subclasses: [] };
      return c as { name: string; subclasses: string[] };
    });
  }
  if (!merged.customAncestries) merged.customAncestries = [];
  if (merged.armorName === undefined) merged.armorName = '';
  if (merged.avatarUrl === undefined) merged.avatarUrl = '';
  // Remove legacy fields
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (merged as any).moveSpeed;
  return merged;
}

export function loadActiveCharacter(): { id: string; data: CharacterData } | null {
  const id = getActiveCharacterId();
  if (!id) return null;
  const characters = loadCharacters();
  const found = characters.find(c => c.id === id);
  if (!found) return null;
  return { id: found.id, data: migrateCharacter(found.data) };
}

// ── Export / Import ─────────────────────────────────────────────────────

export interface CharacterBackup {
  version: number;
  exportedAt: number;
  character: CharacterData;
}

export function exportCharacterToJson(character: CharacterData): void {
  const backup: CharacterBackup = {
    version: 1,
    exportedAt: Date.now(),
    character,
  };
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (character.name || 'персонаж')
    .replace(/[^a-zA-Zа-яёА-ЯЁ0-9_\- ]/g, '')
    .trim()
    .replace(/\s+/g, '_') || 'персонаж';
  a.href = url;
  a.download = `daggerheart_${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importCharacterFromJson(
  file: File,
  onSuccess: (data: CharacterData) => void,
  onError: (msg: string) => void,
): void {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const raw = JSON.parse(e.target?.result as string);
      // Support both raw CharacterData and wrapped backup format
      const data: CharacterData =
        raw.version && raw.character ? raw.character : raw;
      if (typeof data !== 'object' || !data) throw new Error('Неверный формат файла');
      const merged = migrateCharacter(data);
      onSuccess(merged);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Ошибка чтения файла');
    }
  };
  reader.onerror = () => onError('Не удалось прочитать файл');
  reader.readAsText(file);
}
