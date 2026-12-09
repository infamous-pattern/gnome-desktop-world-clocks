// SPDX-License-Identifier: GPL-2.0-or-later
import Gtk from 'gi://Gtk';
import Pango from 'gi://Pango';

import {gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export const PRESETS = Object.freeze([
    {id: 'minimal', title: () => _('Minimal'), layout: 'classic', size: 22, background: 'transparent'},
    {id: 'aligned', title: () => _('Aligned'), layout: 'aligned', size: 26, background: 'transparent'},
    {id: 'high-contrast', title: () => _('High contrast'), layout: 'aligned', size: 30, background: 'solid'},
]);

export const HIGH_CONTRAST_BACKGROUND = '#101820';

export function presetStyles() {
    const provider = new Gtk.CssProvider();
    provider.load_from_string(`
        .world-clocks-preset-sample {
            background-color: #475569;
            color: #ffffff;
            border-radius: 6px;
            padding: 10px 8px;
            font-size: 12px;
        }
        .world-clocks-preset-aligned { font-size: 13px; }
        .world-clocks-preset-high-contrast {
            background-color: ${HIGH_CONTRAST_BACKGROUND};
            font-size: 14px;
        }
    `);
    return provider;
}

export function presetButton(preset, apply) {
    const title = preset.title();
    const card = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 8, valign: Gtk.Align.CENTER});
    const name = new Gtk.Label({label: title, wrap: true, wrap_mode: Pango.WrapMode.WORD_CHAR});
    name.add_css_class('heading');
    card.append(name);

    const sample = new Gtk.Grid({column_spacing: 7, row_spacing: 4});
    sample.add_css_class('world-clocks-preset-sample');
    sample.add_css_class(`world-clocks-preset-${preset.id}`);
    for (const [index, [city, time]] of [[_('London'), '14:40'], [_('Tokyo'), '23:40']].entries()) {
        const inline = preset.layout === 'classic';
        const label = new Gtk.Label({label: inline ? `${city} – ${time}` : city, xalign: 0,
            hexpand: true, ellipsize: Pango.EllipsizeMode.END, width_chars: inline ? 12 : 6});
        sample.attach(label, 0, index, 1, 1);
        if (!inline)
            sample.attach(new Gtk.Label({label: time, xalign: 1}), 1, index, 1, 1);
    }
    card.append(sample);

    const button = new Gtk.Button({child: card, hexpand: true, tooltip_text: _('Apply %s').replace('%s', title)});
    button.update_property([Gtk.AccessibleProperty.LABEL], [_('Apply %s').replace('%s', title)]);
    button.connect('clicked', apply);
    return button;
}
