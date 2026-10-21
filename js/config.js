/**
 * ====================================================================
 * FOR WHEN IT HURTS — PERSONALISATION CONFIGURATION
 * ====================================================================
 * 
 * Hey! This is where you can easily customize the website for your girlfriend.
 * You don't need to touch any code or logic — just edit the text, names, 
 * audio files, and photos below!
 * 
 * Tip: The in-app "Personalize" button also allows changing these directly
 * in the browser!
 */

window.DEFAULT_COMFORT_CONFIG = {
  // --- Personal Names & Nicknames ---
  girlfriendName: "Anshika",
  boyfriendName: "Hrithwin",
  boyfriendNickname: "your jasmine",

  // --- Home Screen Opening Message ---
  welcomeMessage: "Hey Anshika, my love. I know it hurts really bad right now. You don't have to do anything at all. Win is right here with you. ❤️",
  welcomeSubtitle: "No responsibilities, no pressure. Made with all my love, specifically and only for my sweet Anshika.",
  // --- Comfort Reassurance Messages ("Tell me something nice ♡") ---
  reassuranceMessages: [
    "You don't have to be productive today, Anshika. Just rest, okay? I've got you.",
    "I wish I could take all your cramps and pain away. Since I can't, I'm sending you the tightest, warmest hug in the universe.",
    "You deserve to be pampered and taken care of today and every single day, sweet girl.",
    "You can complain to me as much as you want. Your jasmine is always right here to listen.",
    "Your only job right now is to curl up, rest, and let me love you.",
    "Imagine I'm holding you really, really close right now with my warm hands over your tummy.",
    "You don't have to pretend you're strong with me, Anshika. Just let me hold you.",
    "It's completely okay if today is just our blanket-burrito and resting day.",
    "I love you endlessly, Anshika, especially on the days when your body feels terrible.",
    "If I were right beside you, I'd bring you warm water, your favorite treats, and tuck you in tight.",
    "Take deep, slow breaths, sweet girl. Your jasmine isn't going anywhere.",
    "You are my absolute favorite person in the entire world, Anshika.",
    "Curl up under the thickest blanket. I'm tucking you in with all my love from afar.",
    "Whatever you need, whenever you need it, I've always got your back.",
    "I love you so much, Anshika. You are so safe, so cherished, and forever mine."
  ],

  // --- Images For Her Randomizer ---
  imagesForHer: [
    "images-for-her-web/Pasted 21-10-2026 at 20.31.09.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.31.23.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.31.38.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.31.44.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.31.48.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.31.52.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.31.57.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.32.03.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.32.08.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.32.14.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.32.19.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.32.23.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.32.27.jpg",
    "images-for-her-web/Pasted 21-10-2026 at 20.32.33.jpg"
  ],

  // --- Personal Poem ---
  poem: {
    title: "For You, Anshika",
    subtitle: "A few words from Hrithwin's heart",
    lines: [
      "You've got eyes that straight up shine",
      "Your stare is soft and deep as wine",
      "Ik it hurts really bad and you're not fine",
      "You can tell me, if I ever cross the line",
      "If we were cats, with you I'll want to live all lives nine",
      "Anshika, can you please be forever mine..?"
    ],
    signature: "— with all my love, your jasmine (Hrithwin) ❤️"
  },

  // --- Photo Gallery Memories ---
  photos: [
    {
      id: "photo-1",
      src: "assets/images/sunset_walk.jpg",
      caption: "With my sweet Anshika — holding your hand makes everything so peaceful.",
      date: "Sunset Memories"
    },
    {
      id: "photo-2",
      src: "assets/images/cozy_afternoon.jpg",
      caption: "Cozy moments, warm cups, and being by your side.",
      date: "Cozy Days"
    },
    {
      id: "photo-3",
      src: "assets/images/stargazing.jpg",
      caption: "Wrapped under a warm quilt counting shooting stars together.",
      date: "Under The Stars"
    }
  ],


  // --- Virtual Hug Message ---
  virtualHugMessage: "Hold on for a little while, Anshika. Close your eyes and feel Win wrapping both arms around you really, really tight. I'm right here with you. ❤️ — your jasmine",

  // --- Health Notice Text ---
  wellbeingNote: "Anshika, my love — if your period pain regularly feels unbearable or stops you from doing everyday things, you deserve help and care. Please let Hrith know, and consider speaking with a doctor about managing it."
};

/**
 * Helper to get current config (merges localStorage overrides if any)
 */
window.getComfortConfig = function() {
  try {
    const saved = localStorage.getItem('for_when_it_hurts_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...window.DEFAULT_COMFORT_CONFIG, ...parsed };
    }
  } catch (e) {
    console.warn("Could not load saved config from localStorage:", e);
  }
  return { ...window.DEFAULT_COMFORT_CONFIG };
};

/**
 * Helper to save config overrides to localStorage
 */
window.saveComfortConfig = function(newOverrides) {
  try {
    const current = window.getComfortConfig();
    const merged = { ...current, ...newOverrides };
    localStorage.setItem('for_when_it_hurts_config', JSON.stringify(merged));
    return merged;
  } catch (e) {
    console.warn("Could not save config to localStorage:", e);
    return null;
  }
};

/**
 * Helper to reset config back to default
 */
window.resetComfortConfig = function() {
  try {
    localStorage.removeItem('for_when_it_hurts_config');
  } catch (e) {}
  return { ...window.DEFAULT_COMFORT_CONFIG };
};
