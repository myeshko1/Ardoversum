const { sheets } = foundry.applications;

export class ArdoversumActiveEffectSheet extends sheets.ActiveEffectConfig {
  static DEFAULT_OPTIONS = {
    classes: ["ardoversum", "sheet", "active-effect"],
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
    header: { template: "templates/sheets/active-effect/header.hbs" },
    tabs: { template: "templates/generic/tab-navigation.hbs" },
    details: { template: "templates/sheets/active-effect/details.hbs" },
    duration: { template: "templates/sheets/active-effect/duration.hbs" },
    changes: { template: "templates/sheets/active-effect/changes.hbs" },
    scripts: {
      template: "systems/ardoversum/templates/effects/scripts.hbs"
    },
    footer: { template: "templates/generic/form-footer.hbs" }
  };

  static TABS = {
    sheet: {
      tabs: [
        { id: "details", icon: "fa-solid fa-book" },
        { id: "duration", icon: "fa-solid fa-clock" },
        { id: "changes", icon: "fa-solid fa-cogs" },
        { id: "scripts", icon: "fa-solid fa-code" }
      ],
      initial: "details",
      labelPrefix: "EFFECT.TABS"
    }
  };

  async _preparePartContext(partId, context) {
    const partContext = await super._preparePartContext(partId, context);

    if (partId === "scripts") {
      partContext.scripts = this.document.system?.scriptData ?? [];
    }

    return partContext;
  }

  async _onRender(context, options) {
    await super._onRender(context, options);

    const details = this.element.querySelector("section[data-tab='details']");
    if (!details || details.querySelector("[data-effect-source]")) return;

    const source = this.document.sourceName || this.document.origin || "—";
    const sourceGroup = this.element.ownerDocument.createElement("div");
    sourceGroup.classList.add("form-group");
    sourceGroup.dataset.effectSource = "";

    const sourceLabel = this.element.ownerDocument.createElement("label");
    sourceLabel.textContent = "Źródło";

    const sourceFields = this.element.ownerDocument.createElement("div");
    sourceFields.classList.add("form-fields");

    const sourceInput = this.element.ownerDocument.createElement("input");
    sourceInput.type = "text";
    sourceInput.value = source;
    sourceInput.readOnly = true;

    sourceFields.append(sourceInput);
    sourceGroup.append(sourceLabel, sourceFields);
    details.append(sourceGroup);
  }
}
