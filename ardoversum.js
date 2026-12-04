import { WeaponModel } from "./modules/data/items/weapon.js";
import { ArmorModel } from "./modules/data/items/armor.js";
import { EquipmentModel } from "./modules/data/items/equipment.js";
import { SkillModel } from "./modules/data/items/skill.js";
import { PerkModel } from "./modules/data/items/perk.js";
import { HeroModel } from "./modules/data/actors/hero.js";
import { NpcModel } from "./modules/data/actors/npc.js";

const { api, sheets, apps } = foundry.applications;

class ArdoversumHeroSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["ardoversum", "sheet", "actor"],
    position: {
      width: 850,
      height: 700
    },
    window: {
      resizable: true
    },
    form: {
      submitOnChange: true
    }
  };

  static PARTS = {
    main: {
      template: "systems/ardoversum/templates/sheets/actor.hbs"
    }
  };

  // Konfiguracja grupy zakładek "primary-tabs" zgodna z Twoim main.hbs
  static TABS = {
    "primary-tabs": {
      tabs: [
        { id: "tab1" },
        { id: "tab2" },
        { id: "tab3" },
        { id: "tab4" },
      ],
      initial: "tab1"
    }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.actor = this.document;
    context.system = this.document.system;
    context.skillTrees = this.document.items.filter(item => item.type === "skill_tree");
    context.perks = this.document.items.filter(item => item.type === "perk");
    // Przekazanie stanu zakładek (aktywna klasa CSS) do szablonu
    context.tabs = this._prepareTabs("primary-tabs");
    return context;
  }
}

// Rejestracja szablonów częściowych
Hooks.once("init", async function () {
  await foundry.applications.handlebars.loadTemplates([
    "systems/ardoversum/templates/partials/combat.hbs",
    "systems/ardoversum/templates/partials/equipment.hbs",
    "systems/ardoversum/templates/partials/notes.hbs",
    "systems/ardoversum/templates/partials/skill-trees.hbs"
  ]);

  // Rejestracja modeli
  CONFIG.Item.dataModels.weapon = WeaponModel;
  CONFIG.Item.dataModels.armor = ArmorModel;
  CONFIG.Item.dataModels.equipment = EquipmentModel;
  CONFIG.Item.dataModels.skill = SkillModel;
  CONFIG.Item.dataModels.perk = PerkModel;
  CONFIG.Actor.dataModels.hero = HeroModel;
  CONFIG.Actor.dataModels.npc = NpcModel;

  apps.DocumentSheetConfig.registerSheet(foundry.documents.Actor, "ardoversum", ArdoversumHeroSheet, {
    types: ["hero"],
    makeDefault: true
  });
  apps.DocumentSheetConfig.registerSheet(foundry.documents.Item, "ardoversum", CustomItemSheet, {
    types: ["equipment"],
    makeDefault: true,
    label: "Ardoversum - wyposażenie"
  });
});
