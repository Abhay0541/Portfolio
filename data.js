/* ==========================================================================
   EDIT THIS FILE to change what the site shows.
   Every page reads its content from here. To add something (a project, a
   skill, a role), copy an existing entry in that list and change the text.
   ========================================================================== */

window.SITE = {
  name: "Abhay Raj Jain",
  initials: "AJ",

  availability: "Open to internships",
  heroSub:
    "Computer Science & Design student at MITS Gwalior. I build with Python, machine learning and the web, and I learn by making things that work.",

  photo: "", // optional: put a photo next to index.html (for example photo.jpg) and write its name here. It shows at the top of the card on the right of the home page; until then your initials show there.

  location: "Gwalior, India",
  email: "abhayrajjain0541@gmail.com",
  resume: "resume.pdf",

  social: [
    { label: "GitHub", url: "https://github.com/Abhay0541" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/abhay-jain-1750a5381/" }
  ],

  nav: [
    { key: "home", label: "Home", href: "index.html" },
    { key: "about", label: "About", href: "about.html" },
    { key: "projects", label: "Projects", href: "projects.html" },
    { key: "skills", label: "Skills", href: "skills.html" },
    { key: "experience", label: "Experience", href: "experience.html" },
    { key: "education", label: "Education", href: "education.html" },
    { key: "resume", label: "Resume", href: "resume.html" },
    { key: "contact", label: "Contact", href: "contact.html" }
  ],

  /* ---------- About page ---------- */
  about: [
    "I'm a Computer Science & Design student at MITS Gwalior with a growing interest in AI, machine learning and web development.",
    "I like learning by building: data pipelines, classifiers and language-model projects, plus daily DSA practice in C++ to keep my problem solving sharp."
  ],
  aboutBlocks: [
    {
      title: "What I do",
      text: "I work in Python for data and machine learning, and in HTML, CSS and JavaScript for the web. I'm working towards projects that combine both, from a model to something people can actually use."
    },
    {
      title: "Beyond classes",
      text: "I'm a member of the Machine Learning Research Club at my college. I also keep an eye out for online hackathons in the AI space."
    }
  ],
  interests: ["Machine learning", "Web development", "Data structures", "Design"],
  exploring: ["LLM fine-tuning (LoRA / PEFT)", "Physics-informed neural networks", "Full-stack web"],

  /* ---------- Achievements card on the home page ----------
     Up to 3 are shown. href is the page the item links to (leave "" for no link).
     Change the wording, add dates or swap in newer achievements here. */
  achievements: [
    { title: "Completed three projects", line: "EchoText, Suspicious Link Detector and Market Lens", href: "projects.html" },
    { title: "AI for Aspiring Engineers", line: "Course completed and final assessment passed (SWAYAM Plus, IIT Madras)", href: "education.html" },
    { title: "Joined the ML Research Club", line: "Member of the Machine Learning Research Club (MLRC)", href: "experience.html" }
  ],

  /* ---------- Skills page ----------
     Levels: "Proficient", "Learning", "Exploring". Be honest, adjust these. */
  levels: ["Proficient", "Learning", "Exploring"],
  skills: [
    {
      group: "Languages",
      items: [
        { name: "Python", level: "Proficient" },
        { name: "C++ (DSA)", level: "Proficient" },
        { name: "C", level: "Learning" },
        { name: "SQL", level: "Learning" }
      ]
    },
    {
      group: "Data and ML",
      items: [
        { name: "Pandas", level: "Proficient" },
        { name: "NumPy", level: "Proficient" },
        { name: "scikit-learn", level: "Learning" },
        { name: "Hugging Face", level: "Exploring" },
        { name: "LLMOps", level: "Exploring" }
      ]
    },
    {
      group: "Web",
      items: [
        { name: "HTML", level: "Proficient" },
        { name: "CSS", level: "Proficient" },
        { name: "JavaScript", level: "Learning" }
      ]
    },
    {
      group: "Backend",
      items: [
        { name: "FastAPI", level: "Learning" },
        { name: "SQLite", level: "Learning" },
        { name: "Streamlit", level: "Learning" },
        { name: "REST API", level: "Learning" }
      ]
    },
    {
      group: "Tools",
      items: [
        { name: "Git and GitHub", level: "Learning" }
      ]
    }
  ],

  /* ---------- Projects page ----------
     category: "ai", "web" or "data" (names are in the list below)
     featured: true puts the project on the home page (the first 3 are shown) */
  categories: { ai: "AI and ML", web: "Web", data: "Data" },
  projects: [
    {
      title: "EchoText",
      category: "ai",
      status: "Completed",
      featured: true,
      desc: "A local auto-reply agent for Telegram that answers in your own tone, running a quantized Llama-3.2-3B model with no cloud API.",
      result: "Runs fully on a local 3B model, with no cloud API, and replies on Telegram in the user's own tone.",
      tags: ["Python", "Llama", "FastAPI", "SQLite", "Streamlit", "LoRA / PEFT"],
      github: "https://github.com/Abhay0541/EchoText",
      live: "",
      // Shown when someone clicks "Show details". Leave a field empty and that part is hidden.
      // Leave a field empty ("" or []) and that part is hidden.
      details: {
        image: "", // optional: a screenshot file next to index.html, for example "echotext.png"
        challenge: "Generic AI replies sound nothing like the person who is meant to be sending them. The goal was a messaging assistant whose replies match one person's own style.",
        approach: "A quantized Llama-3.2-3B model runs locally, so no cloud API is needed. A FastAPI service builds each prompt from the user's persona and recent chat history, capped at 4 messages with replies limited to 64 tokens to keep it fast. Conversations are stored in SQLite, a Streamlit dashboard controls the agent, and Telegram is connected through Telethon. The model is fine-tuned with LoRA on personal chat history so replies keep the person's style.",
        features: ["Runs fully local, no cloud API", "FastAPI prompt service with persona and history", "SQLite conversation storage", "Streamlit control dashboard", "Telegram integration (WhatsApp underway)", "LoRA fine-tuning for style"],
        learnings: [
          "How to prepare real conversation data for fine-tuning",
          "Why parameter-efficient methods make fine-tuning possible on modest hardware"
        ]
      }
    },
    {
      title: "Suspicious Link Detector",
      category: "ai",
      status: "Completed",
      featured: true,
      desc: "A classifier that flags phishing URLs from features like length, special characters and domain, built with a Random Forest model.",
      result: "Random Forest classifier trained on public phishing-URL datasets. A first version, with a better model planned.",
      tags: ["Python", "scikit-learn", "Random Forest"],
      github: "",
      live: "",
      details: {
        image: "",
        challenge: "Phishing links are made to look normal, so a simple check on the address alone misses many of them.",
        approach: "A Random Forest classifier trained on public phishing-URL datasets, using features such as URL length, special characters and domain details.",
        features: ["URL feature extraction", "Random Forest classifier", "Phishing or safe prediction"],
        learnings: [
          "How feature choice changes model accuracy",
          "Why a first version is rarely the best one"
        ]
      }
    },
    {
      title: "Market Lens",
      category: "data",
      status: "Completed",
      featured: true,
      desc: "A stock data pipeline that pulls prices, cleans them and prepares them for a machine learning backend.",
      result: "Pipeline that downloads and cleans stock prices with yfinance and Pandas, ready for a prediction model.",
      tags: ["Python", "Pandas", "yfinance"],
      github: "",
      live: "",
      details: {
        image: "",
        challenge: "Market data arrives messy and scattered, and a model is only as good as the data fed into it.",
        approach: "A Python pipeline pulls prices with yfinance, cleans and reshapes them with Pandas, and prepares them for a machine learning backend.",
        features: ["Automated price download", "Data cleaning with Pandas", "Ready for model training"],
        learnings: [
          "How to build a repeatable data pipeline",
          "Why clean data matters more than a fancier model"
        ]
      }
    },
    {
      title: "This portfolio",
      category: "web",
      status: "Completed",
      featured: false,
      desc: "The site you are on: multi-page, built with plain HTML, CSS and JavaScript, with all content kept in one data file.",
      result: "",
      tags: ["HTML", "CSS", "JavaScript"],
      github: "",
      live: "https://abhay-raj-jain-portfolio.netlify.app",
      details: {
        image: "",
        challenge: "A portfolio that stays easy to update as projects, skills and certificates keep growing.",
        approach: "Plain HTML, CSS and JavaScript, with every piece of content kept in one data file so pages never need editing by hand.",
        features: ["Multi-page layout", "Dark and light themes", "Content-driven cards", "Details view for each project"],
        learnings: ["Separating content from layout makes a site much easier to change"]
      }
    }
  ],

  /* ---------- Experience page ---------- */
  experience: [
    {
      role: "Member",
      org: "Machine Learning Research Club (MLRC)",
      dates: "Oct 2026 - Present",
      text: "Part of the club's work on machine learning projects and research."
    },
    {
      role: "Member",
      org: "IAENG (International Association of Engineers)",
      dates: "Sep 2026 - Present",
      text: "Professional membership for engineers and computer scientists."
    }
  ],

  /* ---------- Education page ---------- */
  education: [
    {
      title: "B.Tech in Computer Science & Design",
      place: "Madhav Institute of Technology & Science (MITS), Gwalior",
      dates: "2025 - 2029",
      text: "CGPA 9.19 after two semesters. Coursework in data structures and algorithms, machine learning, web development and design."
    }
  ],
  certificates: [
    // Add more here, one entry each. file: a PDF or image in the "certificates" folder. link: optional online verification link.
    { title: "AI for Aspiring Engineers", issuer: "SWAYAM Plus, IIT Madras (IITM Pravartak)", year: "2026", file: "certificates/ai-for-aspiring-engineers.jpg", link: "" },
    { title: "IAENG Membership", issuer: "International Association of Engineers", year: "2026", file: "certificates/iaeng-membership.pdf", link: "" }
  ]
};
