export class CustomItemSheet extends HandlebarsApplicationMixin(sheets.ItemSheetV2) {

    static DEFAULT_OPTIONS = {
        classes: ["ardoversum", "sheet", "item"],
        position: {
            width: 500,
            height: 400
        }
    };

    static PARTS = {
        main: {
            template: "systems/my-system/templates/items/item-sheet.hbs"
        }
    };

    async _prepareContext(options) {
        const context = await super._prepareContext(options);

        context.item = this.item;
        context.system = this.item.system;

        return context;
    }
}
