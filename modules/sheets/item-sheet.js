const { api, sheets } = foundry.applications;

export class ArdoversumEquipmentSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["ardoversum", "sheet", "item"],
    position: {
      width: 550,
      height: 600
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
      template: "systems/ardoversum/templates/items/equipment.hbs"
    }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.item = this.document;
    context.system = this.document.system;

    return context;
  }
}