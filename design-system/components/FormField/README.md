A labelled text input for the birthday date-check form and the tickets form.

The label always sits above the field (never a placeholder standing in for a label). The input is 52px high, 18px text, `radius-md`, a 2px `line` outline on `surface-raised`. A hint in `ink-muted` sits under it. An error thickens the outline to 3px coral and shows the message in `ink` with a coral "!" badge: the message carries the error, not the colour.

You provide the label, the input type, an optional hint, and the error text. Mark optional fields "(לא חובה)"; required is the default and is not marked. Phone and email inputs are `dir="ltr"`; phone uses the numeric keyboard. Error texts are fixed: "רגע, חסר לנו את זה", "נראה שחסרה ספרה - בדקו את מספר הטלפון", "כתובת המייל לא נראית תקינה", "התאריך הזה כבר עבר. בחרו תאריך עתידי", "בשבתות ובחגים המתחם סגור. בחרו יום אחר".
