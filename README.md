# Studio Aarav

A single-page architecture portfolio for Vyonex Winter Cohort task WC26-03. Built with HTML, CSS and plain JavaScript. The project descriptions, credits, press entries and architectural images are illustrative content created for this assignment.

## Run locally

From the project folder, run `node server.mjs` with Node.js 18 or newer and open [the local site](http://127.0.0.1:4173). No package installation or build is required. The preview saves submitted inquiries to `.local/inquiries.jsonl`, outside the public folder. For a visual preview alone, open `public/index.html`.

## Deploy

Import the repository into Netlify. Leave the build command empty and publish the `public` folder. In **Forms**, enable form detection and redeploy. New messages appear in the site's **Forms → project-inquiry** inbox.

## AI use and refinements

- ChatGPT/Codex assisted with the layout, project copy and JavaScript. OpenAI image generation supplied three coordinated architectural views for each project.
- The image sheets were inspected, cropped at their actual frame boundaries and exported as twelve local JPEGs. The two Google Fonts were subsetted for the page and bundled with their licenses.
- The project viewer uses one native dialog. Opening a new project resets its gallery, the controls wrap in either direction, and closing returns keyboard focus to the original card.
- The inquiry form trims blank input, blocks a second click while sending, and keeps the visitor's text if submission fails.
