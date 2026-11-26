# Wedding assets

Put your images and optional background music in these folders:

- `couple/` — hero, groom, and bride photos
- `story/` — story timeline photos
- `gallery/` — slideshow photos
- `music/` — optional background music

Files in `public/assets/` are served from `/assets/`. For example,
`public/assets/couple/hero.jpg` is available at `/assets/couple/hero.jpg`.
Update the matching image paths in `src/wedding.ts` when you add your photos.
Set `musicSource` there to a path such as `/assets/music/wedding.mp3` to enable
the music player.
