"""58-second 14-shot script matching FINAL_Antigravity_Guide_Chintu_Samosa_Oil_Biodiesel.md."""

BEATS = [
    ("rush", 2.0, ["Hot samosas at Raju's stall!"]),
    ("drop", 2.0, ["Sunil's samosa slips and falls!"]),
    ("markCart", 2.0, ["Chintu bhai just marked the cart!"]),
    ("evening", 3.0, ["Evening: a man PAYS for the burnt oil"]),
    ("collect", 3.0, ["Evening: a man PAYS for the burnt oil"]),
    ("transit", 3.0, ["Step 1: Filter burnt bits and water"]),
    ("filter", 4.0, ["Step 1: Filter burnt bits and water"]),
    ("react", 8.0, ["Step 2: Reactor breaks the heavy molecules"]),
    ("settle", 4.0, ["Step 3: Glycerin settles. Golden fuel on top!"]),
    ("drain", 5.0, ["Step 3: Glycerin settles. Golden fuel on top!"]),
    ("wash", 4.0, ["Step 4: Wash, test, blend with diesel = Biodiesel"]),
    ("blend", 4.0, ["Step 4: Wash, test, blend with diesel = Biodiesel"]),
    ("highway", 6.0, ["Big buses and trucks can run on it"]),
    ("finale", 8.0, ["Chintu: Sahi or Galat?", "Comment! Share. Follow."]),
]

HIGHLIGHT = {
    "rush": "Raju's stall",
    "drop": "falls",
    "markCart": "marked the cart!",
    "evening": "PAYS",
    "collect": "PAYS",
    "transit": "Filter",
    "filter": "Filter",
    "react": "heavy molecules",
    "settle": "Golden fuel",
    "drain": "Golden fuel",
    "wash": "Biodiesel",
    "blend": "Biodiesel",
    "highway": "buses and trucks",
    "finale": "Follow",
}

def parts():
    for i, (key, dur, lines) in enumerate(BEATS, 1):
        yield i, key, dur, lines
