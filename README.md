# Birthflix 🎂

A birthday surprise website styled like a streaming service. Every title,
photo and video comes from one file, **`data/content.ts`**. No database or CMS.

```bash
npm install
npm run dev        # open http://localhost:3000
```

## Where things go

```
public/
  images/
    hero/         big banner images            1920×1080  .jpg / .webp
    posters/      tall posters (2:3)           600×900
    thumbnails/   wide row & episode images    1280×720   (16:9)
    profiles/     "Who's watching?" avatars    320×320    (square)
    memories/     photo gallery                any shape
  videos/
    episodes/     full movies & episodes       .mp4 (H.264)
    trailers/     short muted hero clip        .mp4, ≤ 30 s, ≤ 10 MB
  music/          background song              .mp3
```

In `content.ts`, write paths **without** `public`:
`public/images/posters/our-first-date.jpg` → `"/images/posters/our-first-date.jpg"`.

## Add a new poster

1. Save the image as `public/images/posters/my-movie.jpg` (2:3, about 600×900).
2. Open `data/content.ts`, find the title in `titles`, and set
   `poster: "/images/posters/my-movie.jpg"`.
3. Refresh the browser. Poster images appear in rows with `style: "poster"` or `"ranked"`.
   Normal rows use `thumbnail` (16:9), so set that too.

## Add a new photo memory

1. Save it as `public/images/memories/paris-2024.jpg`.
2. In `content.ts`, add a line to `memories`:
   ```ts
   { src: "/images/memories/paris-2024.jpg", caption: "Paris!", date: "Spring 2024" },
   ```
3. Refresh. It appears in the **Photo Memories** row, and clicking it opens it full screen.

## Add a new video

**A movie:**
1. Save it as `public/videos/episodes/my-movie.mp4`.
2. Copy an existing movie block in `titles`, give it a new `id` (e.g. `"my-movie"`),
   and set `video: "/videos/episodes/my-movie.mp4"`, plus `thumbnail` / `poster`.
3. Add `"my-movie"` to the `titleIds` of one or more `rows`.
4. Refresh and press Play.

**An episode:** add `{ title, duration, thumbnail, video }` to a series' `episodes` list.

**The hero trailer:** set `hero.video` (or the title's `trailer`) to a short file in
`public/videos/trailers/`. It starts muted after 3 seconds.

## Good to know

- **Missing files are fine.** You'll see a styled placeholder. In dev mode it shows
  the exact path it expected, and the terminal lists every missing file.
- **Replacing a file with the same name works.** It shows the new version right away.
- **Videos load only when Play is pressed**, so big files don't slow the homepage.
  Convert iPhone `.mov`/HEVC clips to `.mp4` (H.264) so they play in every browser.
- Use lowercase file names with dashes. Paths are case-sensitive once deployed.
- After changing content for a production deploy, run `npm run build` again.
