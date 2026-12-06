# Backlog (pending items for future versions)

## Pending for next version (Houssem, Dec 6 ~7:27pm): interactive-lesson image fix
His spec, to be applied together with more changes he will add later. DO NOT build until his explicit ابني:
- Default image: simple 2D flat cartoon illustration (lighter, works on more/free keys).
- 3D image: optional, selectable in the lesson customizations for keys that support it.
- Prompts moved to the server (his belief/goal; note: investigation Dec 6 found prompts currently compiled client-side in gemini-background.js and noor-hub.js, image call goes direct from teacher browser to Google with the teacher's key, remote prompt bank URL is empty. Moving prompts server-side means standing up a real server path, not just editing config).
- Local SVG drawing stays the last-resort fallback when no image model answers.
- Context: teachers with free/no-image keys currently get the generic flat SVG emblem because scormImageMode() is hardcoded 'gemini_svg' in noor-hub.js.
