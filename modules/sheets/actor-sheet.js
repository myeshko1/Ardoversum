import { openTestDialog } from "../core/test-dialog.js";
import { getQualityDefinition } from "../core/quality-effects.js";
const { api, sheets, apps } = foundry.applications;

export class ArdoversumHeroSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
   get title() {
    return this.document.name;
  }
   _editableMode = false;

   static DEFAULT_OPTIONS = {
      classes: ["ardoversum", "sheet", "actor"],
      position: {
         width: 960,
         height: 680
      },
      window: {
         resizable: true
      },
      form: {
         submitOnChange: true
      },
      actions: {
         openTestDialog: async function (event, target) {
            const statistic = target.dataset.statistic;
            const ability = target.dataset.ability;

            openTestDialog(this.actor, statistic, ability);
         },
         addHopePoint: async function (event, target) {
            await this._adjustHopePoints(1, target);
         },
         subtractHopePoint: async function (event, target) {
            await this._adjustHopePoints(-1, target);
         },
         toggleEditable: async function (event, target) {
            this._editableMode = !this._editableMode;
            await this.render({ force: true });
         },
         openEffect: async function (event, target) {
            await this._openEffect(target);
         },
         toggleEffect: async function (event, target) {
            await this._toggleEffect(target);
         },
         openEquipment: async function (event, target) {
            await this._openEquipment(target);
         },
         deleteEquipment: async function (event, target) {
            await this._deleteEquipment(target);
         },
         updateEquipment: async function (event, target) {
            await this._updateEquipment(target);
         }
      }
   };

   static PARTS = {
      main: {
         template: "systems/ardoversum/templates/actors/hero.hbs"
      }
   };

   // Konfiguracja grupy zakładek "primary-tabs" zgodna z Twoim main.hbs
   static TABS = {
      "primary-tabs": {
         tabs: [
            { id: "combat" },
            { id: "skills" },
            { id: "equipment" },
            { id: "notes" },
         ],
         initial: "combat"
      }
   };

   async _onRender(context, options) {
      await super._onRender(context, options);

      const header = this.element.querySelector(":scope > header");
      if (!header) return;

      let button = header.querySelector("[data-editable-mode-toggle]");
      if (!button) {
         button = header.ownerDocument.createElement("button");
         button.type = "button";
         button.classList.add("header-control", "icon", "fa-solid", "fa-pen-to-square");
         button.title = "Przełącz edycję statystyk";
         button.setAttribute("aria-label", button.title);
         button.dataset.editableModeToggle = "";
         button.dataset.action = "toggleEditable";
      }

      const firstControl = header.querySelector(".header-control:not([data-editable-mode-toggle])");
      if (firstControl) firstControl.before(button);
      else header.append(button);

      button.setAttribute("aria-pressed", String(this._editableMode && this.isEditable));
      button.disabled = !this.isEditable;
   }

   async _adjustHopePoints(amount, target) {
      const input = target.closest("article").querySelector('[name="system.additionals.hopePoints"]');
      const rawCurrent = input.value.trim();
      const current = rawCurrent === "" ? 0 : Number(rawCurrent);
      if (!Number.isFinite(current)) {
         throw new Error("Liczba punktów Nadziei musi być prawidłową liczbą.");
      }

      const updated = Math.max(0, current + amount);
      await this.actor.update({
         "system.additionals.hopePoints": updated
      });
   }

   async _openEffect(target) {
      const effect = Array.from(this.actor.allApplicableEffects(true)).find(
         candidate => candidate.id === target.dataset.effectId
      );
      if (!effect) {
         throw new Error(`Nie znaleziono efektu "${target.dataset.effectId}".`);
      }

      await effect.sheet.render({ force: true });
   }

   async _toggleEffect(target) {
      const effect = Array.from(this.actor.allApplicableEffects(true)).find(
         candidate => candidate.id === target.dataset.effectId
      );
      if (!effect) {
         throw new Error(`Nie znaleziono efektu "${target.dataset.effectId}".`);
      }

      await effect.update({ disabled: !target.checked });
   }

   _getEquipmentItem(target) {
      const item = this.actor.items.get(target.dataset.itemId);
      if (!item || item.type !== "equipment") {
         throw new Error(`Nie znaleziono przedmiotu "${target.dataset.itemId}".`);
      }
      return item;
   }

   async _openEquipment(target) {
      await this._getEquipmentItem(target).sheet.render({ force: true });
   }

   async _deleteEquipment(target) {
      await this._getEquipmentItem(target).deleteDialog();
   }

   async _updateEquipment(target) {
      const item = this._getEquipmentItem(target);
      const field = target.dataset.field;
      if (!["quantity", "weight"].includes(field)) {
         throw new Error(`Nieprawidłowe pole przedmiotu "${field}".`);
      }

      const value = target.valueAsNumber;
      if (!Number.isFinite(value) || value < 0) {
         target.value = item.system[field];
         throw new Error("Ilość i waga przedmiotu muszą być nieujemnymi liczbami.");
      }

      await item.update({
         [`system.${field}`]: value
      });
   }

   async _prepareContext(options) {
      const context = await super._prepareContext(options);
      context.system = this.actor.system;
      context.editable = this._editableMode && this.isEditable;
      const statistics = [
         {
            key: "body",
            label: "Ciało",
            value: this.actor.system.statistics.body.value,
            abilities: [
               {
                  key: "athletics",
                  label: "Atletyka",
                  values: this.actor.system.statistics.body.abilities.athletics.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "agility",
                  label: "Zręczność",
                  values: this.actor.system.statistics.body.abilities.agility.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "endurance",
                  label: "Wytrwałość",
                  values: this.actor.system.statistics.body.abilities.endurance.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               }
            ]
         },
         {
            key: "combat_prowess",
            label: "Walka",
            value: this.actor.system.statistics.combat_prowess.value,
            abilities: [
               {
                  key: "fighting",
                  label: "Fechtunek",
                  values: this.actor.system.statistics.combat_prowess.abilities.fighting.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "accuracy",
                  label: "Celność",
                  values: this.actor.system.statistics.combat_prowess.abilities.accuracy.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "tactics",
                  label: "Taktyka",
                  values: this.actor.system.statistics.combat_prowess.abilities.tactics.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               }
            ]
         },
         {
            key: "practice",
            label: "Praktyka",
            value: this.actor.system.statistics.practice.value,
            abilities: [
               {
                  key: "craft",
                  label: "Rzemiosło",
                  values: this.actor.system.statistics.practice.abilities.craft.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "tinkery",
                  label: "Zaradność",
                  values: this.actor.system.statistics.practice.abilities.tinkery.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "healing",
                  label: "Leczenie",
                  values: this.actor.system.statistics.practice.abilities.healing.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               }
            ]
         },
         {
            key: "senses",
            label: "Zmysły",
            value: this.actor.system.statistics.senses.value,
            abilities: [
               {
                  key: "awareness",
                  label: "Czujność",
                  values: this.actor.system.statistics.senses.abilities.awareness.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "hiddenness",
                  label: "Skrytość",
                  values: this.actor.system.statistics.senses.abilities.hiddenness.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "track",
                  label: "Śledzenie",
                  values: this.actor.system.statistics.senses.abilities.track.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               }
            ]
         },
         {
            key: "mind",
            label: "Umysł",
            value: this.actor.system.statistics.mind.value,
            abilities: [
               {
                  key: "focus",
                  label: "Skupienie",
                  values: this.actor.system.statistics.mind.abilities.focus.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "knowledge",
                  label: "Wiedza",
                  values: this.actor.system.statistics.mind.abilities.knowledge.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "investigation",
                  label: "Śledztwo",
                  values: this.actor.system.statistics.mind.abilities.investigation.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               }
            ]
         },
         {
            key: "relations",
            label: "Relacje",
            value: this.actor.system.statistics.relations.value,
            abilities: [
               {
                  key: "influence",
                  label: "Wpływ",
                  values: this.actor.system.statistics.relations.abilities.influence.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "insight",
                  label: "Obycie",
                  values: this.actor.system.statistics.relations.abilities.insight.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               },
               {
                  key: "etiquette",
                  label: "Etykieta",
                  values: this.actor.system.statistics.relations.abilities.etiquette.map(
                     (value, index) => ({
                        index,
                        value
                     })
                  )
               }
            ]
         }
      ];
      context.statistics = statistics;
      context.effects = Array.from(this.actor.allApplicableEffects(true)).map(effect => ({
         id: effect.id,
         img: effect.img,
         name: effect.name,
         enabled: !effect.disabled
      }));
      const bodyValue = this.actor.system.statistics.body.value;
      const bodyDie = /^d(\d+)$/i.exec(bodyValue);
      if (!bodyDie) {
         throw new Error(`Nieprawidłowa wartość Ciała "${bodyValue}".`);
      }
      context.carryWeight = {
         current: this.actor.items
            .filter(item => item.type === "equipment")
            .reduce(
               (total, item) => total + item.system.weight * item.system.quantity,
               0
            ),
         max: Number(bodyDie[1])
      };
      const prepareCombatItem = async item => ({
         item,
         assignedQualities: [...new Set(item.system.qualities ?? [])].map(id => ({
            id,
            label: getQualityDefinition(id)?.label ?? id
         })),
         enrichedDescription: await foundry.applications.ux.TextEditor.implementation.enrichHTML(
            item.system.description ?? "",
            { async: true, relativeTo: item }
         )
      });
      context.weapons = await Promise.all(
         this.actor.items
            .filter(item => item.type === "weapon")
            .map(prepareCombatItem)
      );
      context.armors = await Promise.all(
         this.actor.items
            .filter(item => item.type === "armor")
            .map(prepareCombatItem)
      );
      context.equipment = await Promise.all(
         this.actor.items
            .filter(item => item.type === "equipment")
            .map(async item => ({
               item,
               assignedQualities: [...new Set(item.system.qualities ?? [])].map(id => ({
                  id,
                  label: getQualityDefinition(id)?.label ?? id
               })),
               enrichedDescription: await foundry.applications.ux.TextEditor.implementation.enrichHTML(
                  item.system.description ?? "",
                  { async: true, relativeTo: item }
               )
            }))
      );

      return context;
   }
}