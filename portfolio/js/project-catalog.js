// Written by the local editor (node admin/server.mjs). Hand edits are fine; keep the values as plain data.

export const projectCatalog = [
  {
    "type": "robotics",
    "categories": [
      "robotics",
      "embedded-systems",
      "automation"
    ],
    "label": "Robotics software · Teams 22034 and 20235",
    "description": "Programmed autonomous and TeleOp control for FIRST Tech Challenge robots in Java with Android Studio. Built all of the camera recognition software with EasyOpenCV, used Road Runner and Pedro Pathing for autonomous paths, and integrated I2C sensors, including gyroscopes and accelerometers, for movement control. Team results include three Finalist Alliance finishes and the Think, Control, Judges’ Choice, Inspire 3rd, and Connect 3rd awards.",
    "year": "2022–2026",
    "image": "assets/projects/ftc-competition-robots-d40dbf96.jpg",
    "imageName": "Screenshot 2026-12-08 005834.png",
    "imageAlt": "FTC Competition Robots project preview",
    "accent": "northstar",
    "tags": [
      "Java",
      "Android Studio",
      "EasyOpenCV",
      "Road Runner",
      "Pedro Pathing",
      "I2C sensors",
      "Autonomous"
    ],
    "resources": [
      {
        "label": "Finalist Alliance · Burlington 2025–26",
        "url": "https://controlscout.org/events/2025/CAONBUQ"
      },
      {
        "label": "Judges’ Choice · St. Catharines 2025–26",
        "url": "https://controlscout.org/events/2025/CAONSCQ"
      },
      {
        "label": "Think · Ontario Championship 2024–25",
        "url": "https://controlscout.org/events/2024/CAONCMP"
      },
      {
        "label": "Inspire 3rd · Mississauga 2024–25",
        "url": "https://controlscout.org/events/2024/CAONMIQ"
      },
      {
        "label": "Control and Finalist · North York 2024–25",
        "url": "https://controlscout.org/events/2024/CAONNYQ"
      },
      {
        "label": "Finalist Alliance · Aurora 2023–24",
        "url": "https://controlscout.org/events/2023/CAONAUQ"
      },
      {
        "label": "Connect 3rd · Central Scarborough 2023–24",
        "url": "https://controlscout.org/events/2023/CAONTOQ2"
      }
    ],
    "pdf": {
      "name": "Real R.P.T Portfolio ( Green Conversion ).pdf",
      "data": "assets/projects/ftc-competition-robots-c87437e6.pdf"
    },
    "link": "https://github.com/Themika/22034-Into-The-Deep",
    "title": "FTC Competition Robots",
    "crop": {
      "x": 71.1,
      "y": 57.2,
      "zoom": 1
    }
  },
  {
    "type": "mechanical-design",
    "categories": [
      "mechanical-design",
      "embedded-systems",
      "automation"
    ],
    "label": "Machine control retrofit",
    "description": "Brought an old CNC machine back into operation with new motors and a control system rebuilt from scratch around a Raspberry Pi, an Arduino, and Klipper. I handled the design, assembly, and programming, including integrating the stepper drivers and motors and building custom firmware for the machine. The rebuilt system successfully cut a test design.",
    "year": "",
    "image": "assets/projects/cnc-machine-rebuild-dad92347.jpg",
    "imageName": "Screenshot 2026-12-09 012818.png",
    "imageAlt": "CNC Machine Rebuild project preview",
    "accent": "atlas",
    "tags": [
      "CNC",
      "Klipper",
      "Raspberry Pi",
      "Arduino",
      "Stepper motors",
      "Custom firmware",
      "Retrofit"
    ],
    "resources": [],
    "pdf": {
      "name": "Technical Report.pdf",
      "data": "assets/projects/cnc-machine-rebuild-e7fcf40b.pdf"
    },
    "link": "#contact",
    "title": "CNC Machine Rebuild",
    "crop": {
      "x": 52.3,
      "y": 45,
      "zoom": 1
    }
  },
  {
    "type": "networking",
    "categories": [
      "networking",
      "embedded-systems"
    ],
    "label": "Network infrastructure",
    "description": "Engineered a DHCP-managed local network to automate IP allocation and ensure low-latency data routing between distributed hardware nodes and host workstations.",
    "year": "",
    "image": "assets/projects/dhcp-managed-local-network-3ae36a1d.jpg",
    "imageName": "Screenshot 2026-12-09 013431.png",
    "imageAlt": "DHCP-Managed Local Network project preview",
    "accent": "atlas",
    "tags": [
      "DHCP",
      "IP allocation",
      "Distributed systems",
      "Low-latency routing"
    ],
    "resources": [],
    "pdf": {
      "name": "Networking Services with Raspberry Pis.pdf",
      "data": "assets/projects/dhcp-managed-local-network-e4acfcda.pdf"
    },
    "link": "#contact",
    "title": "DHCP-Managed Local Network",
    "crop": {
      "x": 0,
      "y": 43.3,
      "zoom": 1
    }
  },
  {
    "year": "",
    "resources": [],
    "pdf": null,
    "categories": [
      "web"
    ],
    "type": "web",
    "title": "Clinical Protocol Hub",
    "label": "Clinical knowledge library",
    "description": "A browser-based library for organizing clinical protocols, treatment options, and their supporting PDFs. It searches inside PDF text, keeps an offline copy in the browser, and can sync through Firebase.",
    "image": "assets/projects/clinical-protocol-hub.png",
    "imageAlt": "Clinical Protocol Hub dashboard showing a test protocol",
    "accent": "signal",
    "tags": [
      "JavaScript",
      "IndexedDB",
      "Firebase",
      "PDF search"
    ],
    "link": "https://github.com/Themika/HSSClinicalShowcase"
  },
  {
    "type": "web",
    "categories": [
      "web"
    ],
    "label": "Clinical workflow tool",
    "description": "A browser-based tool that turns stroke-protocol criteria into guided, step-by-step decision paths. Authorized team members can edit the protocol without changing code, with role-based access and Firebase sync.",
    "year": "",
    "image": "assets/projects/stroke-protocol-algorithm-ef9d2dd5.jpg",
    "imageName": "Screenshot 2026-12-07 003312.png",
    "imageAlt": "Stroke Protocol Algorithm project preview",
    "accent": "field",
    "tags": [
      "JavaScript",
      "Firebase Auth",
      "Firestore",
      "Role-based access"
    ],
    "resources": [],
    "pdf": null,
    "link": "https://github.com/Themika/hhsApp-WebShowcase",
    "title": "Stroke Protocol Algorithm"
  },
  {
    "type": "Programming",
    "categories": [
      "Programming"
    ],
    "label": "Built a browser extension",
    "description": "I built a simple browser extension from scratch that blocks pesky adds",
    "year": "2023",
    "image": "",
    "imageName": "",
    "imageAlt": "Browser Extension project preview",
    "accent": "atlas",
    "tags": [
      "Android Studio"
    ],
    "resources": [],
    "pdf": null,
    "link": "https://github.com/Themika/Block-Site-Extension",
    "title": "Browser Extension",
    "crop": {
      "x": 50,
      "y": 50,
      "zoom": 1
    }
  },
  {
    "type": "robotics",
    "categories": [
      "robotics",
      "embedded-systems",
      "mechanical-design"
    ],
    "label": "RC Car",
    "description": "A mobile robot with two operating modes. In Find Mode, a Pixy camera detects a target object and guides the robot toward it, with an audible alert once it is found. In RC Mode, the user drives from a web app using WASD controls and a live video feed. Ultrasonic sensors provide obstacle avoidance, LEDs indicate the active mode, and optional gesture controls offer a more intuitive way to navigate.",
    "year": "2024",
    "image": "",
    "imageName": "",
    "imageAlt": "RC Car project preview",
    "accent": "atlas",
    "tags": [],
    "resources": [],
    "pdf": null,
    "link": "https://github.com/Themika/RcCar",
    "title": "RC Car"
  },
  {
    "type": "Programming",
    "categories": [
      "Programming",
      "web"
    ],
    "label": "Empower-Hacks",
    "description": "Developed a financial management application designed to help students take control of their personal finances, build better spending habits, and develop financial literacy. Recognizing that many students struggle with budgeting, tracking expenses, and managing their money independently, I wanted to create an accessible platform that brings essential financial management tools together in one application.\n\nThe application incorporates multiple built-in tools that allow users to monitor their spending, track expenses, manage budgets, and better understand where their money is going. By organizing financial information into an accessible interface, the platform helps students identify spending patterns, evaluate their financial habits, and make more informed decisions about how they allocate their money.",
    "year": "2024",
    "image": "",
    "imageName": "",
    "imageAlt": "Empower Hacks project preview",
    "accent": "atlas",
    "tags": [
      "Firebase",
      "Firebase Auth",
      "Firestore"
    ],
    "resources": [],
    "pdf": null,
    "link": "https://github.com/Themika/Empower-Hacks",
    "title": "Empower Hacks",
    "crop": {
      "x": 50,
      "y": 50,
      "zoom": 1
    }
  }
];

export const categoryCatalog = [
  "mechanical-design",
  "embedded-systems",
  "automation",
  "robotics",
  "networking",
  "web",
  "Programming"
];
