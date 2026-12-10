import { ARDOVERSUM } from "./config.js";

const EFFECT_FLAG_SCOPE = "ardoversum";

export function getQualityDefinition(qualityId) {
  if (!Object.prototype.hasOwnProperty.call(ARDOVERSUM.qualities, qualityId)) return null;

  const definition = ARDOVERSUM.qualities[qualityId];
  if (!definition || typeof definition !== "object") {
    throw new Error(`Definicja jakości "${qualityId}" musi być obiektem.`);
  }
  if (typeof definition.label !== "string" || !definition.label.trim()) {
    throw new Error(`Jakość "${qualityId}" musi mieć niepustą etykietę.`);
  }
  if (typeof definition.effectId !== "string" || !definition.effectId.trim()) {
    throw new Error(`Jakość "${qualityId}" musi mieć identyfikator efektu.`);
  }
  if (definition.transfer !== undefined && typeof definition.transfer !== "boolean") {
    throw new Error(`Właściwość transfer jakości "${qualityId}" musi mieć wartość logiczną.`);
  }

  return definition;
}

export async function syncQualityEffects(item) {
  if (!Array.isArray(item.system.qualities)) {
    throw new Error("Dane jakości przedmiotu muszą być listą identyfikatorów.");
  }

  const selectedIds = new Set(item.system.qualities);
  const definitions = new Map();

  for (const qualityId of selectedIds) {
    const definition = getQualityDefinition(qualityId);
    if (!definition) continue;

    definitions.set(qualityId, definition);
  }

  const generatedEffects = Array.from(item.effects).filter(
    effect => effect.getFlag(EFFECT_FLAG_SCOPE, "managedQuality") === true
  );
  const retainedEffects = new Map();
  const deleteIds = [];

  for (const effect of generatedEffects) {
    const qualityId = effect.getFlag(EFFECT_FLAG_SCOPE, "qualityId");
    if (!selectedIds.has(qualityId)) {
      deleteIds.push(effect.id);
      continue;
    }

    if (retainedEffects.has(qualityId)) {
      deleteIds.push(effect.id);
      continue;
    }

    retainedEffects.set(qualityId, effect);
  }

  const updates = [];
  const creates = [];

  for (const [qualityId, definition] of definitions) {
    const effect = retainedEffects.get(qualityId);
    const transfer = definition.transfer ?? false;

    if (!effect) {
      creates.push({
        name: definition.label,
        disabled: false,
        transfer,
        changes: [],
        flags: {
          [EFFECT_FLAG_SCOPE]: {
            managedQuality: true,
            qualityId,
            effectId: definition.effectId
          }
        }
      });
      continue;
    }

    const update = { _id: effect.id };
    if (effect.name !== definition.label) update.name = definition.label;
    if (effect.transfer !== transfer) update.transfer = transfer;
    if (effect.getFlag(EFFECT_FLAG_SCOPE, "effectId") !== definition.effectId) {
      update[`flags.${EFFECT_FLAG_SCOPE}.effectId`] = definition.effectId;
    }
    if (Object.keys(update).length > 1) updates.push(update);
  }

  if (deleteIds.length) {
    await item.deleteEmbeddedDocuments("ActiveEffect", deleteIds);
  }
  if (updates.length) {
    await item.updateEmbeddedDocuments("ActiveEffect", updates);
  }
  if (creates.length) {
    await item.createEmbeddedDocuments("ActiveEffect", creates);
  }
}
