import { openTestDialog } from "../core/test-dialog.js";
const { api, sheets, apps } = foundry.applications;

export class ArdoversumHeroSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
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
            this._editableMode = target.checked;
            await this.render({ force: true });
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

      let checkbox = header.querySelector("[data-editable-mode-toggle]");
      if (!checkbox) {
         const label = header.ownerDocument.createElement("label");
         label.classList.add("editable-mode-toggle");
         label.title = "Przełącz edycję statystyk";

         checkbox = header.ownerDocument.createElement("input");
         checkbox.type = "checkbox";
         checkbox.dataset.editableModeToggle = "";
         checkbox.dataset.action = "toggleEditable";
         checkbox.addEventListener("change", (event) => event.stopPropagation());

         label.append(checkbox, header.ownerDocument.createTextNode("Edycja"));
         const controls = header.querySelector(".window-controls");
         if (controls) header.insertBefore(label, controls);
         else header.append(label);
      }

      checkbox.checked = this._editableMode && this.isEditable;
      checkbox.disabled = !this.isEditable;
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

      return context;
   }
}