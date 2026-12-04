class ArdoversumHeroSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
   static DEFAULT_OPTIONS = {
      classes: ["ardoversum", "sheet", "actor"],
      position: { width: 850, height: 700 },
      window: { resizable: true },
      form: { submitOnChange: true }
   };
   
   static PARTS = { main: { template: "systems/ardoversum/templates/sheets/actor.hbs" }};
   
   async _prepareContext(options) {
      const context = await super._prepareContext(options);
      context.actor = this.document;
      context.system = this.document.system;
      return context;
   }
}