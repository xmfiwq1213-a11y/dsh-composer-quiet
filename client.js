window.__ModuleLoader__.load({
  id: 'dsh-composer-quiet',
  factory() {
    // Slot shadowing: for `list` cells the occupant id is the cell key and
    // the lowest priority renders, so reusing the ids below with a lower
    // priority cleanly replaces only their presentation. No DOM or stylesheet
    // of another plugin is read; no plugin is disabled and no data is touched.
    const HIDDEN_BY_SLOT = {
      'conversation.input.right': [
        'prompt-enhance',
        'image-provider',
        'image-studio',
        'vision-router-mode-toggle',
      ],
      'conversation.input.left': [
        'dsh-design-studio-toggle',
        'eac-design-world/modes',
      ],
    };

    // The voice-input microphone is a `single` cell. A lower-priority
    // registration becomes its active winner and renders nothing.
    const HIDDEN_SINGLE = {
      'conversation.input.activity': 'composer-quiet:activity',
    };

    function Nothing() {
      return null;
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        for (const [slot, ids] of Object.entries(HIDDEN_BY_SLOT)) {
          for (const id of ids) {
            ctx.slots.inject(slot, () =>
              ctx.slots.register({
                name: slot,
                id,
                priority: -100,
              }, Nothing),
            );
          }
        }
        for (const [slot, id] of Object.entries(HIDDEN_SINGLE)) {
          ctx.slots.inject(slot, () =>
            ctx.slots.register({
              name: slot,
              id,
              priority: -100,
            }, Nothing),
          );
        }
      },
    };
  },
});
