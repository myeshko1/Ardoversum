
export class HeroModel extends foundry.abstract.TypeDataModel {

  static defineSchema() {
    const fields = foundry.data.fields;

    // Informacje o bohaterze
    const info = new fields.SchemaField({
      vocation: new fields.StringField({
        initial: ""
      }),

      bio: new fields.HTMLField({
        initial: "",
        blank: true
      }),

      notes: new fields.HTMLField({
        initial: "",
        blank: true
      })
    });

    // Dodatkowe wartości
    const additionals = new fields.SchemaField({
      hopePoints: new fields.NumberField({
        initial: 0,
        min: 0
      }),

      stress: new fields.NumberField({
        initial: 0,
        min: 0
      }),

      spirit: new fields.SchemaField({
        current: new fields.NumberField({ initial: 0 }),
        bonus: new fields.NumberField({ initial: 0 }),
        max: new fields.NumberField({ initial: 0 })
      }),

      movement: new fields.NumberField({
        initial: 0
      }),

      carry_weight: new fields.SchemaField({
        current: new fields.NumberField({ initial: 0 }),
        max: new fields.NumberField({ initial: 0 })
      })
    });

    // Schemat pojedynczej głównej statystyki
    const statistic = (abilityNames) => {
      const abilities = {};

      for (const name of abilityNames) {
        abilities[name] = new fields.ArrayField(
          new fields.StringField(),
          { initial: ["1d4", "", ""] }
        );
      }

      return new fields.SchemaField({
        value: new fields.StringField({
          initial: "1d4"
        }),

        abilities: new fields.SchemaField(abilities)
      });
    };

    // Statystyki bohatera
    const statistics = new fields.SchemaField({
      body: statistic([
        "athletics",
        "agility",
        "endurance"
      ]),

      combat_prowess: statistic([
        "fighting",
        "accuracy",
        "tactics"
      ]),

      practice: statistic([
        "craft",
        "tinkery",
        "healing"
      ]),

      senses: statistic([
        "awareness",
        "hiddenness",
        "track"
      ]),

      mind: statistic([
        "focus",
        "knowledge",
        "investigation"
      ]),

      relations: statistic([
        "influence",
        "insight",
        "etiquette"
      ])
    });

    // Główny schemat bohatera
    return {
      info,
      additionals,
      statistics,

      skill_trees: new fields.ArrayField(
        new fields.ObjectField(),
        { initial: [] }
      ),

      perks: new fields.ArrayField(
        new fields.ObjectField(),
        { initial: [] }
      ),

      injuries: new fields.ArrayField(
        new fields.ObjectField(),
        { initial: [] }
      ),

      equipment: new fields.ArrayField(
        new fields.ObjectField(),
        { initial: [] }
      )
    };
  }
}
