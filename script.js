// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
  initializeMenu();
  initializeScrollButton();
  initializeEmailForm();
  initializeThemeToggle();
  initializeChatbot();
});

// MOBILE MENU
function initializeMenu() {
  const hamburger = document.getElementById('hamb');
  const menu = document.getElementById('menu');

  if (!hamburger || !menu) return;

  const setMenuOpen = (isOpen) => {
    hamburger.classList.toggle('active', isOpen);
    menu.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  };

  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!menu.classList.contains('active'));
  });

  document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !menu.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenuOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      setMenuOpen(false);
    }
  });
}

// SCROLL DOWN BUTTON
function initializeScrollButton() {
  const scrollDown = document.getElementById('scrollDown');
  if (!scrollDown) return;

  scrollDown.addEventListener('click', () => {
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

// EMAIL CONTACT FORM - Using Web3Forms (fast AWS delivery, guaranteed target inbox)
const WEB3FORMS_ACCESS_KEY = 'f8a87d1f-c293-49f2-b595-16c2529d29d1';

function initializeEmailForm() {
  const emailBtn = document.getElementById('emailBtn');
  const contactForm = document.getElementById('contactForm');
  const formMsg = document.getElementById('formMsg');

  if (!contactForm || !emailBtn || !formMsg) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = contactForm.querySelector('input[name="name"]').value.trim();
    const email = contactForm.querySelector('input[name="email"]').value.trim();
    const message = contactForm.querySelector('textarea[name="message"]').value.trim();
    const botcheck = contactForm.querySelector('input[name="botcheck"]');

    if (!name || !email || !message) {
      formMsg.textContent = 'Please fill out all fields.';
      formMsg.style.color = '#d32f2f';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      formMsg.textContent = 'Please enter a valid email address.';
      formMsg.style.color = '#d32f2f';
      return;
    }

    if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      formMsg.textContent = 'Web3Forms access key is not set yet. Add your key in script.js to enable email sending.';
      formMsg.style.color = '#d32f2f';
      return;
    }

    emailBtn.disabled = true;
    formMsg.textContent = 'Sending email...';
    formMsg.style.color = '#1e90ff';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const formData = new FormData();
    formData.append('access_key', WEB3FORMS_ACCESS_KEY);
    formData.append('name', name);
    formData.append('email', email);
    formData.append('replyto', email);
    formData.append('message', message);
    formData.append('subject', `New portfolio message from ${name}`);
    formData.append('from_name', "Jay's Portfolio");
    if (botcheck && botcheck.checked) {
      formData.append('botcheck', 'true');
    }

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Accept': 'application/json'
      },
      body: formData,
      signal: controller.signal
    })
      .then(async (response) => {
        clearTimeout(timeoutId);
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === false) {
          throw new Error(data.message || 'Failed to send email.');
        }

        formMsg.textContent = 'Email sent successfully! Jay will get back to you soon.';
        formMsg.style.color = '#16a34a';
        contactForm.reset();
        setTimeout(() => {
          formMsg.textContent = '';
          emailBtn.disabled = false;
        }, 4000);
      })
      .catch(error => {
        clearTimeout(timeoutId);
        console.error('Contact form error:', error);
        if (error.name === 'AbortError') {
          formMsg.textContent = 'Request timed out. Please try again or contact via WhatsApp.';
        } else {
          formMsg.textContent = error.message || 'Failed to send email. Please try again or reach out via WhatsApp.';
        }
        formMsg.style.color = '#d32f2f';
        emailBtn.disabled = false;
      });
  });
}

// THEME TOGGLE (SVG ICONS)
const SUN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
const MOON_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

function initializeThemeToggle() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;

  const updateThemeButton = (isDark) => {
    themeToggle.innerHTML = isDark ? SUN_ICON : MOON_ICON;
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };

  const savedDark = localStorage.getItem('theme') === 'dark';
  if (savedDark) {
    document.body.classList.add('dark-mode');
  }
  updateThemeButton(savedDark);

  themeToggle.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeButton(isDark);
  });
}

// ===== AI CHATBOT =====
const knowledgeBase = [
  {
    keywords: ['freelance', 'available', 'rate', 'contract', 'hire', 'job'],
    response: "Yes! Jay is available for freelance work (Remote & On-site).\nHe offers:\n• Backend API Development (Node.js & Python)\n• Database Design & Optimization\n• Server Architecture & Auth\nUse the contact form or WhatsApp to discuss your project!"
  },
  {
    keywords: ['python', 'py'],
    response: "Jay works with Python alongside Node.js for backend development, scripting, and automation tasks."
  },
  {
    keywords: ['skill', 'expertise', 'good at', 'know', 'proficient', 'backend', 'technology', 'stack', 'language'],
    response: "Jay's backend skills:\n• Languages & Backend: Node.js, Python, Express.js, Socket.io\n• Databases & Caching: MongoDB, PostgreSQL, Redis\n• APIs & Tools: REST APIs, JWT Auth, Git"
  },
  {
    keywords: ['project', 'build', 'create', 'portfolio', 'showcase', 'ecommerce', 'e-commerce', 'chat server'],
    response: "Jay has built 3 core backend projects:\n1. RESTful API Server — Node.js, Express, MongoDB\n2. E-commerce Backend — Node.js, PostgreSQL, JWT Auth\n3. Real-time Chat Server — Node.js, Socket.io, Redis"
  },
  {
    keywords: ['linkedin', 'github', 'social', 'profile'],
    response: "Connect with Jay online:\nLinkedIn: https://www.linkedin.com/in/buddhbhatti-jay-096431266/\nGitHub: https://github.com/Jay2301-b"
  },
  {
    keywords: ['contact', 'reach', 'email', 'call', 'phone', 'whatsapp', 'message', 'connect'],
    response: "You can reach Jay at:\nEmail: buddhbhattijay2301@gmail.com\nWhatsApp: +91 70695 50828\nLinkedIn: https://www.linkedin.com/in/buddhbhatti-jay-096431266/\nGitHub: https://github.com/Jay2301-b\nOr use the Contact form on this page!"
  },
  {
    keywords: ['database', 'sql', 'mongodb', 'postgresql', 'nosql', 'redis'],
    response: "Jay works with both SQL (PostgreSQL) and NoSQL (MongoDB) databases, plus Redis for caching and message queuing."
  },
  {
    keywords: ['education', 'degree', 'study', 'college', 'qualification', 'bca'],
    response: "Jay holds a Bachelor of Computer Applications (BCA — 65%) and specializes in backend development."
  },
  {
    keywords: ['experience', 'background', 'career', 'professional'],
    response: "Jay is a Backend Developer focused on building scalable APIs, efficient databases, and server-side systems using Node.js and Python."
  },
  {
    keywords: ['resume', 'cv', 'download'],
    response: "Click the Resume button in the navigation bar to view or download Jay's latest resume."
  },
  {
    keywords: ['about', 'who is', 'tell me', 'introduce', 'jay'],
    response: "Jay Buddhbhatti is a Backend Developer who builds scalable and robust server-side systems with Node.js, Python, Express.js, MongoDB, PostgreSQL, and Redis."
  }
];

function initializeChatbot() {
  const aiToggle = document.getElementById('aiToggle');
  const aiChatbot = document.getElementById('aiChatbot');
  const closeChatbot = document.getElementById('closeChatbot');
  const userInput = document.getElementById('userInput');
  const sendBtn = document.getElementById('sendBtn');
  const chatMessages = document.getElementById('chatMessages');

  if (!aiToggle || !aiChatbot || !userInput || !sendBtn || !chatMessages) return;

  const setChatOpen = (isOpen) => {
    aiChatbot.classList.toggle('active', isOpen);
    aiToggle.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      userInput.focus();
    }
  };

  aiToggle.addEventListener('click', () => {
    setChatOpen(!aiChatbot.classList.contains('active'));
  });

  if (closeChatbot) {
    closeChatbot.addEventListener('click', () => setChatOpen(false));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aiChatbot.classList.contains('active')) {
      setChatOpen(false);
    }
  });

  const addMessage = (text, sender) => {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = text;
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const getSmartResponse = (rawMessage) => {
    const message = rawMessage.toLowerCase();

    for (const entry of knowledgeBase) {
      if (entry.keywords.some(keyword => {
        if (keyword.length <= 2) {
          return new RegExp(`\\b${keyword}\\b`).test(message);
        }
        return message.includes(keyword);
      })) {
        return entry.response;
      }
    }

    if (/\b(hi|hello|hey)\b/.test(message)) {
      return "Hey! Welcome to Jay's portfolio. Ask me about his Node.js & Python skills, projects, or freelance availability!";
    }

    if (message.includes('thank')) {
      return "You're welcome! Feel free to ask anything else.";
    }

    return "I can help with Jay's skills (including Node.js & Python), projects, freelance availability, or contact details. What would you like to know?";
  };

  const sendMessage = () => {
    const message = userInput.value.trim();
    if (!message) return;

    addMessage(message, 'user');
    userInput.value = '';

    setTimeout(() => {
      addMessage(getSmartResponse(message), 'bot');
    }, 350);
  };

  sendBtn.addEventListener('click', sendMessage);

  userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });

  document.querySelectorAll('.suggestion-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      userInput.value = btn.getAttribute('data-question') || '';
      sendMessage();
    });
  });
}
