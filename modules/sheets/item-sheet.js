import { ARDOVERSUM } from "../core/config.js";
import { getQualityDefinition, syncQualityEffects } from "../core/quality-effects.js";

const { api, sheets } = foundry.applications;
const { DialogV2 } = api;

export class ArdoversumEquipmentSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
  _htmlDescriptionMode = false;

  get title() {
    return this.document.name;
  }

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
    },
    actions: {
      toggleHTMLDescriptionMode: async function () {
        this._htmlDescriptionMode = !this._htmlDescriptionMode;
        await this.render({ force: true });
      },
      openQualityDialog: function () {
        this._openQualityDialog();
      },
      toggleQualityDetails: function (event, target) {
        const qualityList = target.closest(".quality-list");
        const description = qualityList?.querySelector(".quality-description");
        if (!qualityList || !description) return;

        const wasSelected = target.getAttribute("aria-pressed") === "true";
        qualityList.querySelectorAll(".quality-name").forEach(button => {
          button.setAttribute("aria-pressed", "false");
        });
        description.hidden = true;

        if (wasSelected) return;

        target.setAttribute("aria-pressed", "true");
        description.querySelector("strong").textContent = target.textContent;
        description.querySelector("span").textContent = target.dataset.qualityDescription;
        description.hidden = false;
      }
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
    context.editable = this.isEditable;
    context.htmlDescriptionMode = this._htmlDescriptionMode && context.editable;
    if (!context.htmlDescriptionMode) {
      context.enrichedDescription = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
        context.system.description ?? "",
        { async: true, relativeTo: this.document }
      );
    }
    const selectedQualities = new Set(context.system.qualities);
    context.assignedQualities = [...selectedQualities].map(id => {
      const definition = getQualityDefinition(id);
      return {
        id,
        label: definition?.label ?? id,
        description: definition?.description ?? "Ta jakość nie jest już dostępna w systemie."
      };
    });

    return context;
  }

  _openQualityDialog() {
    if (!this.isEditable) {
      throw new Error("Nie masz uprawnień do edycji tego przedmiotu.");
    }

    const selectedQualities = new Set(this.document.system.qualities);
    const qualityOptions = Object.keys(ARDOVERSUM.qualities).map(id => {
      const definition = getQualityDefinition(id);
      return { id, label: definition.label, selected: selectedQualities.has(id) };
    });
    const knownQualityIds = new Set(qualityOptions.map(quality => quality.id));
    const unknownQualities = [...selectedQualities]
      .filter(id => !knownQualityIds.has(id))
      .map(id => ({ id, label: `${id} (nieznana)`, selected: true }));
    const escapeHTML = foundry.utils.escapeHTML;
    const checkboxes = [...qualityOptions, ...unknownQualities].map(quality => `
      <label class="form-group">
        <input type="checkbox" name="qualityIds" value="${escapeHTML(quality.id)}"
          ${quality.selected ? "checked" : ""}>
        <span>${escapeHTML(quality.label)}</span>
      </label>
    `).join("");

    const dialog = new DialogV2({
      window: {
        title: "Jakości przedmiotu"
      },
      content: `<div class="ardoversum-quality-dialog">${checkboxes}</div>`,
      buttons: [
        {
          action: "cancel",
          label: "Anuluj",
          default: false
        },
        {
          action: "confirm",
          label: "Zapisz",
          default: true,
          callback: (event, button) => [
            ...button.form.querySelectorAll('input[name="qualityIds"]:checked')
          ].map(input => input.value)
        }
      ],
      submit: async qualityIds => {
        if (Array.isArray(qualityIds)) await this._setQualities(qualityIds);
      }
    });

    dialog.render({ force: true });
  }

  async _setQualities(qualityIds) {
    if (!this.isEditable) {
      throw new Error("Nie masz uprawnień do edycji tego przedmiotu.");
    }

    const knownQualityIds = new Set(Object.keys(ARDOVERSUM.qualities));
    const currentUnknownQualityIds = new Set(
      this.document.system.qualities.filter(id => !knownQualityIds.has(id))
    );

    for (const qualityId of qualityIds) {
      if (!knownQualityIds.has(qualityId) && !currentUnknownQualityIds.has(qualityId)) {
        throw new Error(`Nieznana jakość przedmiotu: "${qualityId}".`);
      }
      if (knownQualityIds.has(qualityId) && !getQualityDefinition(qualityId)) {
        throw new Error(`Nieznana jakość przedmiotu: "${qualityId}".`);
      }
    }

    await this.document.update({
      "system.qualities": [...new Set(qualityIds)]
    });
    await syncQualityEffects(this.document);
  }
}