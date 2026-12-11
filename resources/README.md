# Learning resources architecture

This directory is an architecture and editorial planning area. It intentionally contains no public placeholder article or empty category page. A public resource page should be added only when its content is complete, checked and useful on its own.

## Proposed public URL structure

```text
/resources/
  english/
    grade-05/
      term-1/
        unit-01/
          lesson-01/
            index.html
  teacher-guides/
    lesson-planning/
      index.html
  study-skills/
    exam-preparation/
      index.html
```

Use stable, lowercase, hyphenated paths. Keep one canonical URL for each page. If Arabic and English versions are both published, give each version its own URL and add reciprocal `hreflang` annotations only after both versions exist.

## Resource types

- **Student lesson:** explanation, learning objective, key vocabulary, examples, guided practice, independent practice and answer key.
- **Revision guide:** concise topic summary, common errors, worked examples and self-check questions.
- **Teacher guide:** classroom purpose, suggested sequence, materials, differentiation and assessment notes.
- **Study skill:** practical, age-appropriate advice with examples and a clear action students can try.

## Required page metadata

Every published resource should state:
- title and concise original description;
- grade, subject, term, unit and lesson where relevant;
- language and intended audience;
- named author or responsible editor;
- original publication date and last substantive review date;
- source references, including official book/unit references where used;
- content type and a small set of relevant topics.

## Editorial and quality gate

1. Write original explanations; do not republish scanned textbook pages, answer keys or third-party papers without permission.
2. Check every answer, worked example, curriculum reference and external link before publication.
3. Make the page useful without requiring a visitor to click through to an app.
4. Provide meaningful headings, readable mobile layout, descriptive link text and alt text for informative images.
5. Identify official sources accurately; do not imply Ministry endorsement.
6. Add a canonical URL, Open Graph/Twitter metadata and appropriate JSON-LD only when the page is ready to publish.
7. Add the URL to `sitemap.xml) only after the page is public, indexable and tested.
8. Do not publish thin category pages, placeholder copy, generated text without review, or near-duplicate pages for every grade/unit.

## Initial scope

Start with a small, carefully reviewed set of original English resources for grades 5–8, then expand based on verified curriculum coverage. Do not claim full grade/subject coverage until each page exists and has been checked.
