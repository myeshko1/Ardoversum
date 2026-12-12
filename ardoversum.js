// import { WeaponModel } from "./modules/data/items/weapon.js";
// import { ArmorModel } from "./modules/data/items/armor.js";
import { EquipmentModel } from "./modules/data/items/equipment.js";
import { ArdoversumActiveEffectModel } from "./modules/data/effects/active-effect.js";
// import { SkillModel } from "./modules/data/items/skill.js";
// import { PerkModel } from "./modules/data/items/perk.js";
import { HeroModel } from "./modules/data/actors/hero.js";
// import { NpcModel } from "./modules/data/actors/npc.js";
import { ArdoversumEquipmentSheet } from "./modules/sheets/item-sheet.js";
import { ArdoversumHeroSheet } from "./modules/sheets/actor-sheet.js";
import { ArdoversumActiveEffectSheet } from "./modules/sheets/active-effect-sheet.js";
// import { ArdoversumNpcSheet } from "./modules/sheets/npc-sheet.js";

const { api, sheets, apps } = foundry.applications;

// Rejestracja szablonów częściowych
Hooks.once("init", async function () {

  // Ładowanie partiali arkusza bohatera
  await foundry.applications.handlebars.loadTemplates([
    "systems/ardoversum/templates/actors/parts/combat.hbs",
    "systems/ardoversum/templates/actors/parts/skill-trees.hbs",
    "systems/ardoversum/templates/actors/parts/notes.hbs",
    "systems/ardoversum/templates/actors/parts/equipment.hbs",
    "systems/ardoversum/templates/actors/parts/statistics.hbs",
    "systems/ardoversum/templates/effects/scripts.hbs"
  ]);

  CONFIG.Actor.dataModels.hero = HeroModel;
  // CONFIG.Actor.dataModels.npc = NpcModel;
  CONFIG.Item.dataModels = {
    equipment: EquipmentModel,
    weapon: EquipmentModel,
    armor: EquipmentModel
    // weapon: WeaponModel,
    // armor: ArmorModel
  };
  CONFIG.ActiveEffect.dataModels ??= {};
  CONFIG.ActiveEffect.dataModels.base = ArdoversumActiveEffectModel;

  // Rejestracja własnego arkusza bohatera
  apps.DocumentSheetConfig.registerSheet(
    foundry.documents.Actor,
    "ardoversum",
    ArdoversumHeroSheet,
    {
      types: ["hero"],
      makeDefault: true,
      label: "Ardoversum - Karta bohatera"
    }
  );
  apps.DocumentSheetConfig.registerSheet(
    foundry.documents.Item,
    "ardoversum",
    ArdoversumEquipmentSheet,
    {
      types: [
        "weapon",
        "armor",
        "equipment"
      ],
      makeDefault: true,
      label: "Ardoversum - Karta przedmiotu"
    }
  );
  apps.DocumentSheetConfig.registerSheet(
    foundry.documents.ActiveEffect,
    "ardoversum",
    ArdoversumActiveEffectSheet,
    {
      makeDefault: true,
      label: "Ardoversum - Efekt"
    }
  );

});
