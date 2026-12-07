/* ==========================================================
   MAX.OS — project data
   ----------------------------------------------------------
   All projects live here. To add one, copy an entry and change it.

   id        unique, lowercase, used in the URL (?project=id)
   summary   one short line for the card (keep it under ~70 characters)
   kind      bachelor only: "project" (semester project) or "course"
   status    personal only: "shipped", "in progress" or "idea"
   images    paths from the site root, first image = cover.
             w and h are the pixel size, used to fit the collage
             (leave them out and the site measures the image itself)
   thumb     optional thumbnail for the card / list instead of the
             first image (e.g. a logo you don't want in the window)
   links     optional buttons, e.g. a video or a download
   embed     optional page to show live instead of images
   ========================================================== */

window.MAXOS_PROJECTS = {
  "bachelor": [
    {
      "id": "bob",
      "file": "bob.txt",
      "title": "BOB: Stress-Relief Companion",
      "category": "interactive object",
      "kind": "project",
      "summary": "A soft companion that senses stress and guides your breathing.",
      "lead": "BOB was developed during CBL-P2 as a portable stress-relief companion that helps users become aware of stress and regulate their breathing.",
      "sections": [
        {
          "title": "Overview & mechanism",
          "text": "The prototype uses a pulse sensor to measure heart rate and compare it to an adjustable threshold. When the measured heart rate is elevated, BOB gives red LED feedback and starts a 40-second breathing routine. During this routine, the body expands and contracts through an internal servo mechanism, helping the user follow the breathing rhythm physically. When the heart rate is not elevated, BOB gives calmer blue feedback instead. The final prototype combined an Arduino Uno, pulse sensor, RGB LED strip, mini servo, battery pack, 3D printed internal parts and a soft exterior."
        },
        {
          "title": "My contribution",
          "text": "My contribution focused mainly on the technical and physical development of the prototype. I designed and assembled several of the 3D printed internal parts using Fusion 360. I also helped build the circuit and integrate the electronic components. A major part of my work was writing sections of the Arduino code, especially the logic that connected the heart rate threshold system to the servo movement. This made it possible for BOB to respond physically when the measured heart rate was elevated. Around the midterm, I also helped research how users would naturally hold BOB, which informed the placement of the pulse sensor."
        },
        {
          "title": "Reflection",
          "text": "BOB was important for me because it showed how sensors, code, movement, light and product embodiment can work together in one physical-digital interaction. It also taught me that technical functionality only becomes meaningful when it supports the intended user experience."
        }
      ],
      "tags": ["prototype", "interaction", "industrial design", "arduino", "embodied interaction", "stress relief"],
      "images": [
        { "src": "assets/images/project1/cover.jpeg", "caption": "final prototype", "w": 1536, "h": 2048 },
        { "src": "assets/images/project1/01.jpg", "caption": "components", "w": 3509, "h": 2480 },
        { "src": "assets/images/project1/02.jpeg", "caption": "midterm demo day", "w": 1200, "h": 1600 },
        { "src": "assets/images/project1/03.jpeg", "caption": "team", "w": 1600, "h": 1200 }
      ]
    },
    {
      "id": "hart-van-woensel",
      "file": "hart-van-woensel.txt",
      "title": "Hart van Woensel",
      "category": "service design",
      "kind": "project",
      "summary": "A preventive community health concept for Catharina Hospital.",
      "lead": "Hart van Woensel was developed during P3 within the Health & Inclusive Design squad as a preventive health concept for Catharina Hospital and the Woensel neighbourhood.",
      "sections": [
        {
          "title": "Overview & system",
          "text": "The project responded to a challenge from Catharina Hospital, which is dealing with increasing pressure on care. Instead of designing a medical product, we looked at how everyday factors such as loneliness, limited support at home, low structure after discharge and lack of community connection can influence health. The final concept became a preventive community centre for the Woensel neighbourhood. Hart van Woensel supports health in a non-medical way, by creating situations where social contact, movement, shared meals and informal support can happen naturally. The system included a physical community centre, recurring activities, a website, a booklet, a visual identity and a communication structure for hospital staff."
        },
        {
          "title": "My contribution",
          "text": "My contribution was mainly in research, sketching, visualisation, model making and stakeholder communication. During the research phase, I helped map the healthcare context, stakeholders and existing initiatives around Woensel. Through interviews, field observations, literature research and meetings with Catharina Hospital, we learned that accessibility and trust were crucial. I then helped translate those insights into visual material, including sketches, spatial concepts, presentation slides, branding explorations and the physical model. Because the concept was not one clear product, the visual communication had to carry a lot of the story. This pushed me to work more deliberately with hierarchy, clarity and storytelling."
        },
        {
          "title": "Reflection",
          "text": "Hart van Woensel was an important project for me because it moved away from the type of physical product I was more used to. It taught me how industrial design can also operate through systems, services and stakeholder relationships. The concept was received positively by Catharina Hospital, who saw potential in using it as a starting point for future development. For me, it was a useful introduction to designing something broader than an object."
        }
      ],
      "tags": ["research", "system", "concept"],
      "images": [
        { "src": "assets/images/project2/cover.jpeg", "caption": "scaled model", "w": 2574, "h": 2305 },
        { "src": "assets/images/project2/01.jpeg", "caption": "booklet front page", "w": 620, "h": 722 },
        { "src": "assets/images/project2/02.jpeg", "caption": "exploratory logo sketch", "w": 1600, "h": 1600 },
        { "src": "assets/images/project2/03.jpeg", "caption": "final demo day display", "w": 4032, "h": 3024 }
      ]
    },
    {
      "id": "bomb-clock",
      "file": "bomb-clock.txt",
      "title": "The Bomb Clock",
      "category": "interaction design",
      "kind": "course",
      "summary": "An alarm clock you have to defuse before it stops ringing.",
      "lead": "The Bomb Clock was made for the Aesthetics of Interaction course as an alarm puzzle that deliberately makes waking up more physical and inconvenient.",
      "sections": [
        {
          "title": "Overview & interaction",
          "text": "Instead of making an alarm easier to stop, we deliberately made the action more physical, tense and inconvenient. The final prototype was an alarm clock that had to be defused like a bomb. Users had to interact with different sides of the object by twisting a knob, connecting wires, solving a sliding puzzle and pressing a button grid. Only after completing these actions did the large red top button become available. The goal was not efficiency, but tension, hesitation and a small feeling of reward when the alarm was finally stopped."
        },
        {
          "title": "My contribution",
          "text": "My contribution was mainly in the technical integration and ideation of the prototype. I created the circuit for the electronic components, connected the separate parts and wrote the code needed for the different systems to work together. This included making the LEDs, buttons and puzzle elements respond correctly during the defusing sequence. I also contributed through sketching and idea generation. Several interaction ideas and physical elements that started as sketches or early concepts became part of the final prototype. Across the process, I helped translate the rough alarm puzzle idea into a more complete physical-digital interaction."
        },
        {
          "title": "Reflection",
          "text": "The final prototype was a mostly functional interactive alarm puzzle. The strongest moment was the release of the red top button, which only became usable after the other tasks were completed. That release was done with a Wizard of Oz trick. This project taught me that interaction design is not only about what a product does, but also about how it feels to use. Small details like resistance, timing, sound and physical effort can strongly shape the experience."
        }
      ],
      "tags": ["interaction", "arduino", "prototype", "tactile", "embodied interaction"],
      "images": [
        { "src": "assets/images/project3/cover.jpeg", "caption": "cover", "w": 1066, "h": 1600 },
        { "src": "assets/images/project3/01.jpeg", "caption": "components context", "w": 1536, "h": 2048 },
        { "src": "assets/images/project3/02.png", "caption": "main iterations", "w": 1080, "h": 1080 },
        { "src": "assets/images/project3/03.jpeg", "caption": "final prototype", "w": 1066, "h": 1600 }
      ]
    },
    {
      "id": "earth-day",
      "file": "earth-day.txt",
      "title": "Earth Day Celebration",
      "category": "speculative design",
      "kind": "course",
      "summary": "A speculative dinner about fairness, labour and social division.",
      "lead": "Earth Day Celebration was made for DUB220 as a speculative dinner about fairness, labour and social division.",
      "sections": [
        {
          "title": "Overview & setup",
          "text": "Earth Day Celebration placed four participants inside a fictional space-colony ritual, where Earth is no longer home but something remembered through ceremony. In the scenario, every participant received an Earth Day capsule. Before dinner, they used mechanical click counters to represent their work performance. The number of clicks determined the quality of their meal. Higher-ranked participants received a better Earth-focused meal, while lower-ranked participants received a simpler version. On paper, everyone had the same task. In practice, the setup quickly created competition, suspicion and comparison."
        },
        {
          "title": "My contribution",
          "text": "My contribution was mainly in shaping the physical reveal, sketching the capsule interaction, making visual material and helping frame the dinner as a designed social experiment. I worked on how the capsule should open and how the moment of reveal could become the focal point of the dinner. The capsule had a hard metallic outside and a soft floral inside, creating a contrast between space technology and the memory of Earth. I also helped develop the visual and material atmosphere around the table, menu, counters and ritual, so the speculative world felt understandable enough for participants to react to."
        },
        {
          "title": "Reflection",
          "text": "The final result was a speculative dinner that made fairness feel unstable. Small design choices, like the counter, the unequal menu and the reveal mechanism, were enough to create pride, jealousy, resistance and discomfort. The project showed me that speculative design can be useful because it makes hidden social behaviour visible. It also taught me that making something strange or exaggerated can sometimes make a system easier to discuss."
        }
      ],
      "tags": ["speculative design", "interaction", "ritual", "testing", "social behaviour"],
      "images": [
        { "src": "assets/images/project4/cover.png", "caption": "flower mechanism", "w": 1080, "h": 1080 },
        { "src": "assets/images/project4/01.jpeg", "caption": "click counter", "w": 1200, "h": 1600 },
        { "src": "assets/images/project4/02.png", "caption": "context sketch", "w": 2362, "h": 2362 },
        { "src": "assets/images/project4/03.jpeg", "caption": "final dinner", "w": 1600, "h": 1200 }
      ]
    },
    {
      "id": "creative-programming",
      "file": "creative-programming.txt",
      "title": "Creative Programming",
      "category": "physical computing",
      "kind": "course",
      "summary": "Generative visuals and an Arduino-controlled rocket game.",
      "lead": "Creative Programming consisted of two smaller projects that explored coding as both a visual and interactive design tool.",
      "sections": [
        {
          "title": "Overview & interaction",
          "text": "The first challenge was a generative visual experiment made in Processing. I created randomised eye compositions using vector shapes, constraints and variation. The second challenge moved from image-making into interaction. I built a small rocket game in Processing, controlled through an Arduino setup with a potentiometer and thermistor. The player controls the rocket, dodges clouds and stars, and tries to reach a finish line. Left-right movement is controlled with the potentiometer, while the boost is controlled by heat through the thermistor."
        },
        {
          "title": "My contribution",
          "text": "My contribution was the full development of both challenges. For the generative eye composition, I worked with vector-based shapes to build the sclera, iris and pupil before adding randomised variation. A major issue appeared when a raster-based mask did not export properly as a vector PDF, so I rebuilt the behaviour with constraints instead. For the rocket game, I wrote the Processing code, connected Arduino input through serial communication and mapped the potentiometer and thermistor values to movement and boost. I also worked on calibration, gravity, drag, acceleration, screen constraints, camera offsetting, collisions, flames, clouds, stars and game states."
        },
        {
          "title": "Reflection",
          "text": "The final result showed two different ways of using creative programming. The first challenge was more visual and generative, while the second was interactive and responsive. This course made coding feel less like a purely technical skill and more like a way to sketch behaviour. It also showed me how physical input can give a simple digital interaction much more personality."
        }
      ],
      "tags": ["electronics", "making", "prototype", "processing", "arduino"],
      "images": [
        { "src": "assets/images/project5/cover.png", "caption": "challenge 2 gameplay", "w": 1331, "h": 799 },
        { "src": "assets/images/project5/01.jpg", "caption": "challenge 2 setup", "w": 4000, "h": 3000 },
        { "src": "assets/images/project5/02.png", "caption": "challenge 1 early idea", "w": 1402, "h": 938 },
        { "src": "assets/images/project5/03.jpg", "caption": "challenge 1 outcome", "w": 5834, "h": 3750 }
      ],
      "links": [
        {
          "label": "Watch the video",
          "href": "https://www.youtube.com/watch?v=-PtuvHu_7ZY"
        }
      ]
    },
    {
      "id": "id-8",
      "file": "id-8.txt",
      "title": "ID-8",
      "category": "hybrid game design",
      "kind": "project",
      "summary": "A cooperative physical-digital board game about design challenges.",
      "lead": "ID-8 was my first Industrial Design project: a hybrid physical-digital board game about creative problem-solving and teamwork.",
      "sections": [
        {
          "title": "Overview & gameplay",
          "text": "ID-8 is played as one team, with one shared pawn. The goal is to complete three challenges from each zone on the board. The board contains coloured areas, modifier cards, challenge cards and a rotating centre disk that can move the pawn to a random location. White spots trigger the disk mechanism. Black spots trigger a modifier card, which makes the next challenge more difficult. Some challenges are timed, some use a small rubric, and others rely on the group judging their own result. The main focus is not winning quickly, but brainstorming, making, discussing and finding efficient solutions together."
        },
        {
          "title": "My contribution",
          "text": "My contribution was mainly in concept development, early testing, board mechanics, challenge cards, visual direction and physical prototyping. I helped explore different educational objectives before we narrowed the game down to problem-solving, collaboration and creativity. In an early version, we tested more competitive challenges based on missing senses, such as drawing blindfolded while someone else explained without hearing. That test showed the game felt too repetitive and not collaborative enough. I then helped shift the concept towards a cooperative design challenge and worked on elements such as board layout, challenge structure, modifier cards, pawns, packaging and the spinning centre mechanism."
        },
        {
          "title": "Reflection",
          "text": "The final result was ID-8, a hybrid board game with custom pawns, challenge cards, modifiers, packaging and a physical board. Looking back, the project was messy but very useful. It taught me how easy it is to skip alignment in a group, and how important testing is before polishing details. As my first ID project, it introduced me to iteration, teamwork and designing through making."
        }
      ],
      "tags": ["hybrid game", "teamwork", "prototyping", "education", "design process"],
      "images": [
        { "src": "assets/images/project6/cover.jpg", "caption": "cover", "w": 4032, "h": 3024 },
        { "src": "assets/images/project6/01.jpeg", "caption": "game context", "w": 1600, "h": 1432 },
        { "src": "assets/images/project6/02.png", "caption": "team", "w": 726, "h": 538 },
        { "src": "assets/images/project6/03.jpeg", "caption": "final prototype", "w": 1200, "h": 1181 }
      ]
    },
    {
      "id": "sleep-study",
      "file": "sleep-study.txt",
      "title": "Exercise & Sleep Quality Study",
      "category": "data research",
      "kind": "course",
      "summary": "A sensor study on how exercise affects sleep quality.",
      "lead": "This project was made for Making Sense of Sensors and looked at whether endurance exercise before sleep had a visible effect on sleep quality.",
      "sections": [
        {
          "title": "Overview & method",
          "text": "The Exercise & Sleep Quality Study combined several data sources: Mi Band heart-rate data, ESP32 temperature and humidity measurements, smartphone audio recordings and daily Likert-scale questionnaires. Participants followed rest, light exercise and hard exercise days, then measured their sleep overnight. We used RMSSD as a heart-rate variability metric, compared it with training intensity, and also looked at sleep scores, sleep duration, room conditions and restlessness from audio. The interesting part was not only the result, but how fragile the data chain became once people, sensors and routines were involved."
        },
        {
          "title": "My contribution",
          "text": "My contribution was mainly in setting up the exercise structure, cleaning and combining the final data, making early heart-rate and sleep-to-exercise visualisations, working on the participant plots and helping write and polish the final report. A lot of the work involved dealing with timestamp problems, missing audio files, sensor exports, participant folders, corrupted recordings and data that did not line up neatly. I helped make the data comparable enough to discuss patterns, while also staying critical about what those patterns could actually prove."
        },
        {
          "title": "Reflection",
          "text": "The final result was inconclusive in a useful way. We did not find a statistically significant relationship between exercise intensity and sleep quality. Some small trends appeared, but they were too inconsistent to claim anything strong. For me, the value of the project was learning how difficult everyday data research actually is. Sleep, exercise, stress, room conditions and human behaviour are all tangled together. This made evidence-based design feel less abstract, but also made me more critical of easy conclusions."
        }
      ],
      "tags": ["data", "sensors", "research", "sleep", "exercise", "arduino"],
      "images": [
        { "src": "assets/images/project8/cover.jpeg", "caption": "Mi Band for tracking heart-rate data", "w": 1500, "h": 2000 },
        { "src": "assets/images/project8/01.jpeg", "caption": "sensor setup", "w": 2000, "h": 1500 },
        { "src": "assets/images/project8/02.jpeg", "caption": "submission size", "w": 446, "h": 236 },
        { "src": "assets/images/project8/03.jpg", "caption": "analysis and findings", "w": 1600, "h": 1100 }
      ]
    }
  ],
  "personal": [
    {
      "id": "workout-tracker",
      "file": "workout-tracker.txt",
      "title": "Workout Tracker App",
      "category": "app development",
      "status": "in progress",
      "summary": "A Flutter app to plan, log and review workouts.",
      "lead": "This personal project started from a frustration with existing workout tracking apps and became a self-directed Flutter prototype.",
      "sections": [
        {
          "title": "Overview & app logic",
          "text": "The Workout Tracker App is a personal Android prototype built to create programs, start workouts, log exercises, save sets and review training progress over time. The goal was not just to make another basic logging app, but to build something that supports how I personally want to train: quickly entering weight and reps, keeping previous sessions available and eventually giving smarter feedback based on progress. The app was built in Flutter using Dart and a modular screen structure. It includes separate areas for programs, active workouts, analytics, exercise data and settings."
        },
        {
          "title": "Update: version 1.0.2",
          "text": [
            "In September I did a big update round, based on how I actually used the app in the gym. The version went from 1.0.0 to 1.0.2.",
            "Progress tracking was rebuilt. Every set now gets an estimated one-rep max, so 60 kg × 10 counts as stronger than 60 kg × 8. From that, the app works out a trend in % per month for every exercise, every muscle group and overall, and shows whether you are progressing, stable or declining over the last 1, 3 or 6 months.",
            "I also added gyms. You save the gyms you train at and every workout remembers where it was done. The same exercise can feel very different on another machine, so every gym and machine combination gets its own trend, and you can mark an exercise as done on another machine so it doesn't distort your progress. Notes are saved per exercise per gym, for things like seat height.",
            "Logging got more reliable. An unfinished workout is saved automatically and can be picked up again, even after closing the app, and a bar on every tab shows that a workout is still open. Past workouts can now be edited. The rest timer runs as a notification with a live countdown and an alert when the rest is over, so the phone can stay in your pocket.",
            "Smaller additions: ten colour themes instead of only dark mode, exporting and importing all data as a backup file (with undo), and demo data for testing new builds."
          ]
        },
        {
          "title": "My contribution",
          "text": "My role in this project was basically everything. I designed the structure, built the app, tested the logic, fixed errors and kept refining the interface in the gym until it started to feel usable. I used Riverpod for state management, so the app could handle changing workout data more cleanly. The technical side involved setting up local storage, structured data models, providers and systems for saving and updating workout sessions. I also asked friends to test the app on different devices and with different workout preferences, which helped me avoid designing only from my own training logic."
        },
        {
          "title": "Reflection",
          "text": "The result is a working Android prototype that can be installed through an APK file and used for workout tracking. For me, the project was valuable because it combined something I care about personally with actual software development. It also forced me to think about perspective, because not everyone approaches training with the same habits or mindset. Version 1.0.2 already took on a lot of the analytics and stability work. Next, I want to keep refining it and eventually explore iOS or web-based compatibility."
        }
      ],
      "tags": ["flutter", "dart", "fitness", "app development", "testing"],
      "thumb": "assets/images/project7/thumb.jpg",
      "images": [
        { "src": "assets/images/project7/01.jpeg", "caption": "workout page", "w": 1080, "h": 2340 },
        { "src": "assets/images/project7/02.jpeg", "caption": "program page", "w": 945, "h": 2048 },
        { "src": "assets/images/project7/03.jpeg", "caption": "analytics page", "w": 945, "h": 2048 },
        { "src": "assets/images/project7/cover.jpeg", "caption": "settings page", "w": 1080, "h": 2340 },
        { "src": "assets/images/project7/07.jpg", "caption": "workout in progress, version 1.0.2", "w": 945, "h": 2100 },
        { "src": "assets/images/project7/04.jpg", "caption": "programs, version 1.0.2", "w": 945, "h": 2100 },
        { "src": "assets/images/project7/05.jpg", "caption": "progress analytics, version 1.0.2", "w": 945, "h": 2100 },
        { "src": "assets/images/project7/06.jpg", "caption": "settings, version 1.0.2", "w": 945, "h": 2100 }
      ]
    },
    {
      "id": "max-os",
      "file": "max-os.app",
      "title": "MAX.OS",
      "category": "web design",
      "status": "in progress",
      "summary": "This website: a portfolio built as a tiny operating system.",
      "lead": "MAX.OS is my portfolio, built as a small fictional operating system.",
      "sections": [
        {
          "title": "Overview & concept",
          "text": "Instead of a standard portfolio template, the site behaves like a retro desktop: a menu bar, windows, files and folders. Every page is its own app with its own interface, while the shared system keeps everything together. The previous version was built with ChatGPT. This version is a full rebuild with a cleaner codebase, page transitions, a working phone version and a separate identity per page."
        },
        {
          "title": "My contribution",
          "text": "Concept, visual identity, content, structure and testing. The site is plain HTML, CSS and JavaScript, hosted for free on GitHub Pages. For the rebuild I worked with Claude as a coding partner, while I directed the structure, interactions and visual decisions."
        },
        {
          "title": "Reflection",
          "text": "Still being built. The reflection comes when it's done."
        }
      ],
      "tags": ["web", "html/css/js", "interaction", "visual identity"],
      "thumb": "assets/images/project9/thumb.jpg",
      "images": [
        { "src": "assets/images/project9/cover.jpg", "caption": "the desktop", "w": 1440, "h": 900 },
        { "src": "assets/images/project9/01.jpg", "caption": "an opened project window", "w": 1440, "h": 900 },
        { "src": "assets/images/project9/02.jpg", "caption": "the Qwiek page", "w": 1440, "h": 900 },
        { "src": "assets/images/project9/03.jpg", "caption": "the phone version", "w": 780, "h": 1688 }
      ]
    }
  ]
};
