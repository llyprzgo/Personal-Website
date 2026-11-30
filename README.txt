Lily Perez — Personal Portfolio Website

Open index.html using VS Code Live Server.

Navigation: Home, About, Projects, Contact.
Projects page: 5 square preview cards per row at desktop widths. Use arrow buttons to scroll to additional projects. The first two visible cards are fully opaque; the third, fourth and fifth are 80%, 60%, and 40%. On smaller screens, fewer cards show to avoid horizontal overflow.

Generative Image System (Fall 2024) is the first Design card and opens design-project.html. Its gallery includes all 8 supplied images, plus the original process PDF. Click images to enlarge, close with X, backdrop click, or Escape.

Future project slots are labeled Coming soon rather than presenting fictional completed work. Replace their thumbnail, title, date, and link in projects.html as you create portfolio entries.

The square cards use CSS aspect-ratio: 1 / 1 and object-fit: cover, so rectangular source images are cropped for the preview without changing the originals. Gallery images use height: auto and retain original proportions.

design.html and programming.html now redirect to projects.html to preserve older bookmarked URLs.

Adobe Fonts Fenwick is loaded from your existing Typekit link and requires an internet connection and a correctly configured Adobe Fonts web project.

Existing about/contact/programming-project content is preserved. Existing images that were referenced but not uploaded (e.g., profile.jpg, programming-project.jpg) are not included; replace those paths with real assets when ready.

The previous Personal Website.txt was visible in the folder screenshot but was not uploaded, so its contents are not included.


REVISION — Individual project gallery carousels (November 23, 2026)
design-project.html now has Final Products and Process Images carousels, all images at 100% opacity.
Final Products: -03 (magenta/green), -08 (blue/orange), -09 (green/blue).
Process Images: -06, -07, -01, -04, -08 (the final -08 was provided again as a process image).
Each preview preserves the image aspect ratio, offers a hover caption, and opens in the existing lightbox.
Modify the caption text inside design-project.html in each detail-slide-overlay span.
