# Digital Postcards — one-minute field guide

The page is a static reader. There is no upload form, account, PIN, backend, or browser-side photo storage. Add photographs and notes to the repository, then commit and push to main.

1. Copy the finished photo into images/postcards/ (for example, day01-01.jpg).
2. Open data/postcards.json and add a photo object, a note object, or both. Keep the objects inside one JSON array and add a comma between entries.
3. Save, commit, and push. The timeline reads the updated JSON file from GitHub Pages.

Add entries in the order you want them to appear within a day. Days are grouped and sorted chronologically. Photo files can be landscape (4:3) or portrait (3:4).

## Copy-paste template

```json
[
  {
    "type": "photo",
    "id": "day-01-01",
    "date": "2026-12-24",
    "dayLabel": "24 DEC",
    "route": "DAY 01 · Mumbai → Phuentsholing",
    "location": "BAGDOGRA",
    "index": "01",
    "caption": "First cold morning air off the tarmac.",
    "image": "images/postcards/day01-01.jpg",
    "ratio": "landscape"
  },
  {
    "type": "note",
    "id": "day-01-note-1",
    "date": "2026-12-24",
    "dayLabel": "24 DEC",
    "route": "DAY 01 · Mumbai → Phuentsholing",
    "text": "Left Mumbai 06:15. Air India Express IX 1176. Border dusk ahead."
  }
]
```

For a portrait photograph, set ratio to portrait. The optional fullImage field can point to a larger image for the lightbox; when omitted, image is used in both places. Keep image paths relative to the site root.
