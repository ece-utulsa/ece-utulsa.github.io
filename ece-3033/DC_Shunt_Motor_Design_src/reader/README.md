# Student reader: Designing a DC Shunt Motor

Source of `ece-3033/Designing_a_DC_Shunt_Motor_reader_v0.1.0.pdf`.

- `reader.html`: the text, Letter size, Arial, dark on light.
- `figures.js`: captures the figures from the tool at the 5 hp reference motor (into `fig_raw/`, not committed); `crop.py` writes `fig/`.
- `build_pdf.js`: renders the PDF with Playwright's Chromium.

```
NODE_PATH=$(npm root -g) node figures.js && python3 -I crop.py
NODE_PATH=$(npm root -g) node build_pdf.js
```

The PDF carries a creation date, so a rebuild is equal in content but not byte for byte.
