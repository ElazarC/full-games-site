The live open / closed indicator in the header.

A 12px dot ringed in `line` plus words. `fg-status--open` is `status-open` (lime, pulsing), `fg-status--soon` is `status-soon` (sun, the last 60 minutes), the default is `status-closed` (coral: closed, Shabbat, holiday). The dot never stands alone: the words carry the state, the dot repeats it.

You provide the state and the two text parts (state, then the time). Texts are fixed: "פתוח עכשיו · עד 19:30", "נסגר בקרוב · עד 19:30", "סגור · נפתח היום/מחר ב-10:00", "שבת שלום · נפתח ביום ראשון ב-10:00", "חג שמח · נפתח [יום] ב-10:00". Clicking opens the hours popover. If there is no data, show nothing.
