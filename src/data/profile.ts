export interface LittleThing {
  icon: string; // emoji or label
  title: string;
  detail: string;
}

export interface GalleryItem {
  id: number;
  image: string; // points to /images/filename.jpg or URL
  caption: string;
}

export interface ProfileData {
  herName: string;
  heroSubtitle: string;
  avatarUrl: string;
  about: {
    name: string;
    school: string;
    course: string;
    dream: string;
  };
  littleThings: LittleThing[];
  spotifyPlaylist: string; // Paste your public playlist or album URL here
  gallery: GalleryItem[];
  surprise: {
    envelopeHint: string;
    messageTitle: string;
    messageText: string;
    signOff: string;
  };
}

export const profileData: ProfileData = {
  herName: "Ja", // 👈 Her name
  heroSubtitle: "A tiny corner of the internet made for you ☁️",
  // Put a square photo in public/images/hero-avatar.jpg, or use this cute fallback:
  avatarUrl: "./pics/1.jpg",

  about: {
    name: "Jacel F. Rebolledo",
    school: "Western Mindanao State University",
    course: "Psychology",
    dream: "Future Psychologist",
  },

  littleThings: [
    { icon: "☁️", title: "Still discovering", detail: "I'm still learning the little things that make you, you.", }, { icon: "♡", title: "One thing I know", detail: "Getting to know you has been pretty nice so far.", }, { icon: "✨", title: "To be continued...", detail: "There's still a lot I don't know about you yet, and that's the fun part.", },
  ],

  // Leave empty or with placeholder text to show the cute vinyl player fallback.
  // When ready, paste your playlist link like: "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M"
  spotifyPlaylist: "https://open.spotify.com/playlist/2W50D0xukyUQMRXdMKjeEB?pi=HFQOTSKgSwC0z&nd=1&dlsi=7e9da6bdb88b400a",

  gallery: [
    {
      id: 1,
      image: "./pics/2.jpg",
      caption: "Sun kissed 🙇",
    },
    {
      id: 2,
      image: "./pics/3.jpg",
      caption: "Reddddd! ♡",
    },
    {
      id: 3,
      image: "/pics/4.jpg",
      caption: "My type of pic ✨",
    },
    {
      id: 4,
      image: "./pics/5.jpg",
      caption: "Wallpaper Worthy 🌸",
    },
  ],

  surprise: {
    envelopeHint: "Tap to open the envelope ✉️",
    messageTitle: "Just a gentle reminder ☁️",
    messageText:
      "I've really enjoyed our talks lately! Don't forget to take breaks, drink lots of water, and get some rest. Hope today brings you lots of reasons to smile ♡",
    signOff: "Have a wonderful day ✨",
  },
};