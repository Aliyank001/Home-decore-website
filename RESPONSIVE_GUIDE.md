# Responsive design guide

The Luxe site uses fluid spacing and typography in `css/style.css` and page-specific layouts in `css/pages.css`.

- The primary navigation switches to a menu at 850px. The menu supports Escape and closes when a visitor selects a link or clicks outside it.
- The contact page moves to one column at 800px.
- At 640px and below, the home hero and editorial features stack. Catalog and gallery cards use two columns.
- At 420px and below, each contact field has its own row.
- Product and gallery dialogs fit the viewport and support keyboard dismissal. Reduced-motion preferences disable animated scroll and transitions.

The browser verification covered all six pages at 320, 390, 768, 1024, and 1440 CSS pixels.
