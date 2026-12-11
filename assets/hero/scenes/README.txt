Time-based hero scenes
======================
The home page picks a scene from the visitor's own local clock:

  night      8 PM to 6 AM   (20:00 - 05:59)
  morning    6 AM to 12 PM  (06:00 - 11:59)
  afternoon  12 PM to 5 PM  (12:00 - 16:59)
  evening    5 PM to 8 PM   (17:00 - 19:59)

Each scene folder holds the same four files:

  hero.mp4     the film, silent, 1600 px wide, H.264 (about 2 MB for 4 seconds)
  hero-sm.mp4  the same film, 900 px wide, for phones
  poster.jpg   the first frame of the film
  end.webp     the end frame (the photo the film lands on; same picture as the film's last frame), 1536 x 864

To switch a scene on, drop its four files in its folder and set its flag to true in js/scene.js (READY).
Until a scene has its files, the visitor sees the afternoon scene.

Preview any scene without waiting for the hour:  index.html?scene=night   (or morning, afternoon, evening)
or by hour:  index.html?time=21
