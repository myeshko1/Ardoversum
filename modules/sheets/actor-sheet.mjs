class ArdoversumHeroSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
   static DEFAULT_OPTIONS = {
      classes: ["ardoversum", "sheet", "actor"],
      position: { width: 650 },
      window: { resizable: true },
      form: { submitOnChange: true }
   };
   
   static PARTS = {
      main: { template: "system/ardoversum/templates/sheets/hero/main.hbs" }/*,
      combat: { template: "system/ardoversum/templates/partials/hero-sheet-combat.hbs" },
      skill_trees: { template: "system/ardoversum/templates/partials/hero-sheetskill_trees.hbs" },
      equipment_and_notes: { template: "system/ardoversum/templates/partials/hero-sheet-eqnotes.hbs" }
      */ // tylko główne elementy najpierw
   };
   
   async _prepareContext(options) {
      const context = await super._prepareContext(options);
      context.actor = this.document;
      context.system = this.document.system;
      return context;
   }
}