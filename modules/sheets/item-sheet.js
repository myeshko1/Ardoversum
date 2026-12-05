const { api, sheets } = foundry.applications;

export class ArdoversumItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["ardoversum", "sheet", "item"],
    position: {
      width: 550,
      height: 500
    },
    form: {
      submitOnChange: true
    }
  };

  static PARTS = {
    main: {
      template: "systems/ardoversum/templates/sheets/item.hbs"
    }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.item = this.document;
    context.system = this.document.system;

    return context;
  }
}