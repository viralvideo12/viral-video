# Vial Video — User Website

এই ফোল্ডারে **Vial Video User Website**-এর সম্পূর্ণ কোড রয়েছে। এটি একটি প্রিমিয়াম ডার্ক থিমের ভিডিও দেখার ও ডাউনলোড করার ওয়েবসাইট, যা সরাসরি Firebase Firestore-এর সাথে যুক্ত (Firebase Storage ছাড়াই)।

---

## ফোল্ডার ও ফাইলের তালিকা (File Structure)

```
Vial-Video-User-Website/
├── index.html             # ইউজার ওয়েবসাইটের মূল HTML পেজ (Header, Welcome Banner, Categories, Video Grid, Modals, Footer)
├── css/
│   └── user-style.css     # প্রিমিয়াম ডার্ক থিম, পার্পল/পিংক/ব্লু গ্রেডিয়েন্ট, ২-কলাম ভিডিও কার্ড ও রেসপনসিভ ডিজাইন
├── js/
│   ├── firebase-config.js # Firebase কনফিগারেশন ও Admin Panel-এর লিংক সেটআপ ফাইল
│   ├── ad-manager.js      # Monetag Direct Link/Smartlink, টাইমার, Popunder এবং Header/Footer ব্যানার অ্যাড সিস্টেম
│   ├── video-player.js    # এইচডি ভিডিও প্লেয়ার ও হাই-স্পিড ডাউনলোড সিস্টেম
│   └── user-app.js        # Firebase থেকে রিয়েল-টাইম ভিডিও, ক্যাটাগরি, সার্চ ও অ্যাড সেটিংস লোড করার মূল স্ক্রিপ্ট
└── README.md              # এই নির্দেশিকা ফাইল
```

---

## Firebase কনফিগারেশন কোথায় বসাবেন?

১. `js/firebase-config.js` ফাইলটি খুলুন।
২. আপনার Firebase Console → Project Settings → Your Apps → Web App থেকে পাওয়া `firebaseConfig` অবজেক্টটি বসিয়ে দিন:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `messagingSenderId`
   - `appId`
৩. একই ফাইলে `ADMIN_PANEL_URL`-এ আপনার অ্যাডমিন প্যানেলের লাইভ লিংক বসিয়ে দিন।

---

## মোবাইল থেকে GitHub-এ আপলোড ও লাইভ করার নিয়ম

১. আপনার মোবাইলের File Manager বা ZArchiver অ্যাপ দিয়ে `Vial-Video-User-Website.zip` ফাইলটি **Extract** করুন।
২. Extract করার পর `Vial-Video-User-Website` ফোল্ডারের ভেতরে `index.html`, `css`, `js` এবং `README.md` ফাইলগুলো দেখতে পাবেন।
৩. প্রথমে `js/firebase-config.js` ফাইলটি এডিট করে আপনার Firebase তথ্য বসিয়ে সেভ করুন।
৪. ব্রাউজারে [GitHub.com](https://github.com) ওপেন করে একটি নতুন Repository তৈরি করুন (যেমন: `vial-video-user`)।
৫. Repository-তে **Add file → Upload files** এ ক্লিক করে `Vial-Video-User-Website` ফোল্ডারের ভেতরের সব ফাইল (`index.html`, `css/`, `js/`, `README.md`) সিলেক্ট করে **Commit changes** দিন।
৬. এরপর Repository-এর **Settings → Pages → Branch: main / root** সিলেক্ট করে Save করুন। কয়েক মিনিটের মধ্যেই আপনার User Website লাইভ হয়ে যাবে।
