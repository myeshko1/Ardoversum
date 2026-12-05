const { api, sheets, apps } = foundry.applications;

export class ArdoversumHeroSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["ardoversum", "sheet", "actor"],
    position: {
      width: 1250,
      height: 900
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