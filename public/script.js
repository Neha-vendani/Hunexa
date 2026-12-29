/*
 HUNEXA - FRONTEND JAVASCRIPT
 Express backend + SQLite + Career Assessment
 Updated student registration and returning student flow
*/

const PROFILE_KEY = "hunexaStudentProfile";
const API_BASE = "http://localhost:3000";

let currentRecommendations = [];
let assessmentQuestions = [];
let assessmentAnswers = [];
let currentQuestionIndex = 0;
let selectedAnswer = null;
let selectedCareer = "";
let isReturningStudent = false;

/* CAREER-SPECIFIC QUESTION BANK */

const QUESTION_BANK = {
    "web development": [
        {
            question: "Which HTML element creates a hyperlink?",
            options: ["<link>", "<a>", "<href>", "<url>"],
            answer: 1,
            explanation: "The anchor element, <a>, creates hyperlinks."
        },
        {
            question: "Which CSS property changes text colour?",
            options: ["font-style", "color", "background", "text-size"],
            answer: 1,
            explanation: "The color property controls text colour."
        },
        {
            question: "Which JavaScript keyword declares a variable that can be reassigned?",
            options: ["const", "let", "static", "define"],
            answer: 1,
            explanation: "The let keyword declares a reassignable block-scoped variable."
        },
        {
            question: "What does responsive web design mean?",
            options: [
                "A website works on different screen sizes",
                "A website only works on computers",
                "A website has no images",
                "A website loads without HTML"
            ],
            answer: 0,
            explanation: "Responsive design adapts a website to different screen sizes."
        },
        {
            question: "Which method selects an element using its ID in JavaScript?",
            options: [
                "getElementById()",
                "getClass()",
                "selectID()",
                "findElement()"
            ],
            answer: 0,
            explanation: "getElementById() selects an element using its ID."
        }
    ],

    "graphic design": [
        {
            question: "What is the main purpose of visual hierarchy?",
            options: [
                "To make every element look identical",
                "To guide the viewer's attention",
                "To remove all colours",
                "To increase file size"
            ],
            answer: 1,
            explanation: "Visual hierarchy guides viewers toward important information."
        },
        {
            question: "What does typography refer to?",
            options: [
                "The arrangement and appearance of text",
                "Image compression",
                "Video editing",
                "Website hosting"
            ],
            answer: 0,
            explanation: "Typography concerns the style and arrangement of text."
        },
        {
            question: "What is the purpose of contrast in a design?",
            options: [
                "To make elements easier to distinguish",
                "To make everything the same colour",
                "To remove spacing",
                "To reduce readability"
            ],
            answer: 0,
            explanation: "Contrast helps distinguish elements and improves clarity."
        },
        {
            question: "Which colour combination is generally considered complementary?",
            options: [
                "Colours opposite each other on the colour wheel",
                "Two identical colours",
                "Only black and white",
                "Any two random colours"
            ],
            answer: 0,
            explanation: "Complementary colours sit opposite each other on the colour wheel."
        },
        {
            question: "What is a vector graphic?",
            options: [
                "An image made from mathematical paths",
                "A photograph made only of pixels",
                "A sound file",
                "A spreadsheet"
            ],
            answer: 0,
            explanation: "Vector graphics use paths and can be resized without losing sharpness."
        }
    ],

    "ui/ux design": [
        {
            question: "What is the main goal of user experience design?",
            options: [
                "Making products easier and more useful to use",
                "Adding as many colours as possible",
                "Making every page identical",
                "Reducing all functionality"
            ],
            answer: 0,
            explanation: "UX design focuses on the overall experience of users."
        },
        {
            question: "What is a wireframe?",
            options: [
                "A basic layout showing a page's structure",
                "A finished animation",
                "A database table",
                "A programming language"
            ],
            answer: 0,
            explanation: "A wireframe is a simple structural plan for an interface."
        },
        {
            question: "Why is user testing important?",
            options: [
                "It identifies usability problems",
                "It automatically writes code",
                "It changes the company name",
                "It removes the need for research"
            ],
            answer: 0,
            explanation: "User testing helps identify problems through real user interaction."
        },
        {
            question: "What is a prototype?",
            options: [
                "An early model used to test an idea",
                "A final legal contract",
                "A database backup",
                "A marketing slogan"
            ],
            answer: 0,
            explanation: "A prototype lets designers test an idea before final development."
        },
        {
            question: "What does accessibility in design mean?",
            options: [
                "Making products usable by people with different needs",
                "Using only large images",
                "Removing navigation",
                "Using only one font"
            ],
            answer: 0,
            explanation: "Accessible design considers users with different abilities and needs."
        }
    ],

    "data science": [
        {
            question: "What is data cleaning?",
            options: [
                "Finding and correcting inaccurate or incomplete data",
                "Deleting every record",
                "Designing a logo",
                "Creating a presentation"
            ],
            answer: 0,
            explanation: "Data cleaning improves data quality before analysis."
        },
        {
            question: "What does the mean represent in statistics?",
            options: [
                "The average value",
                "The most frequent value",
                "The middle value only",
                "The largest value"
            ],
            answer: 0,
            explanation: "The mean is calculated by dividing the sum by the number of values."
        },
        {
            question: "What is a dataset?",
            options: [
                "A collection of related data",
                "A graphic design tool",
                "A computer monitor",
                "A programming error"
            ],
            answer: 0,
            explanation: "A dataset is an organised collection of related data."
        },
        {
            question: "Why are visualisations used in data analysis?",
            options: [
                "To make patterns and trends easier to understand",
                "To hide information",
                "To remove all data",
                "To replace every calculation"
            ],
            answer: 0,
            explanation: "Visualisations communicate patterns and trends clearly."
        },
        {
            question: "What is a missing value in a dataset?",
            options: [
                "A data field with no recorded value",
                "A duplicate chart",
                "A completed calculation",
                "A programming language"
            ],
            answer: 0,
            explanation: "A missing value is a field without an available recorded value."
        }
    ],

    "digital marketing": [
        {
            question: "What does SEO stand for?",
            options: [
                "Search Engine Optimization",
                "Social Email Operation",
                "System Editing Option",
                "Search Entry Output"
            ],
            answer: 0,
            explanation: "SEO improves a website's visibility in search engine results."
        },
        {
            question: "What is a target audience?",
            options: [
                "The group a campaign is intended to reach",
                "The people who design a logo",
                "A company's computer network",
                "A list of software errors"
            ],
            answer: 0,
            explanation: "A target audience is the group a marketing campaign aims to reach."
        },
        {
            question: "What is a call to action?",
            options: [
                "A prompt encouraging someone to take a step",
                "A type of database",
                "A design file",
                "A website error"
            ],
            answer: 0,
            explanation: "A call to action encourages a user to do something."
        },
        {
            question: "Which metric measures how many people clicked a link?",
            options: [
                "Click-through rate",
                "Font size",
                "File format",
                "Page width"
            ],
            answer: 0,
            explanation: "Click-through rate measures clicks relative to impressions."
        },
        {
            question: "Why is audience research important?",
            options: [
                "It helps understand customer needs and preferences",
                "It removes the need for planning",
                "It guarantees every sale",
                "It replaces product quality"
            ],
            answer: 0,
            explanation: "Audience research helps create relevant marketing messages."
        }
    ],

    "business": [
        {
            question: "What is a business plan?",
            options: [
                "A document outlining goals and how to achieve them",
                "A list of employee birthdays",
                "A graphic design file",
                "A programming language"
            ],
            answer: 0,
            explanation: "A business plan describes goals, strategies and operations."
        },
        {
            question: "What is market research?",
            options: [
                "Collecting information about customers and competitors",
                "Designing a website",
                "Installing software",
                "Writing computer code"
            ],
            answer: 0,
            explanation: "Market research helps understand customers, competitors and demand."
        },
        {
            question: "What is revenue?",
            options: [
                "Money earned from business activities",
                "The number of employees",
                "The cost of a logo",
                "The number of website pages"
            ],
            answer: 0,
            explanation: "Revenue is the income generated through business activities."
        },
        {
            question: "What is a target market?",
            options: [
                "The group of customers a business aims to serve",
                "A company's office address",
                "A type of software",
                "A list of suppliers only"
            ],
            answer: 0,
            explanation: "A target market is the intended customer group."
        },
        {
            question: "Why is budgeting important?",
            options: [
                "It helps plan and control spending",
                "It guarantees unlimited profit",
                "It removes all business costs",
                "It replaces customer research"
            ],
            answer: 0,
            explanation: "Budgeting helps a business plan how to use its money."
        }
    ],

    "database management": [
        {
            question: "Which SQL command retrieves data from a table?",
            options: ["INSERT", "SELECT", "DELETE", "UPDATE"],
            answer: 1,
            explanation: "SELECT retrieves records from a database table."
        },
        {
            question: "Which SQL clause filters records?",
            options: ["ORDER BY", "GROUP BY", "WHERE", "CREATE"],
            answer: 2,
            explanation: "WHERE filters records using a condition."
        },
        {
            question: "What is a primary key?",
            options: [
                "A field that uniquely identifies each record",
                "A duplicate field",
                "A table description",
                "A type of chart"
            ],
            answer: 0,
            explanation: "A primary key uniquely identifies each record in a table."
        },
        {
            question: "What is database normalization?",
            options: [
                "Organising data to reduce redundancy",
                "Adding random duplicate records",
                "Changing a table's colour",
                "Deleting every relationship"
            ],
            answer: 0,
            explanation: "Normalization organises data to reduce unnecessary duplication."
        },
        {
            question: "What is a foreign key?",
            options: [
                "A field that refers to a key in another table",
                "A password for a computer",
                "A duplicate database",
                "A type of image"
            ],
            answer: 0,
            explanation: "A foreign key establishes a relationship between tables."
        }
    ],

    "software engineering": [
        {
            question: "What is the main purpose of software testing?",
            options: [
                "To identify defects and check requirements",
                "To create company advertisements",
                "To replace documentation",
                "To increase screen brightness"
            ],
            answer: 0,
            explanation: "Testing checks whether software works as expected and identifies defects."
        },
        {
            question: "What is a software requirement?",
            options: [
                "A documented need or capability of a system",
                "A computer wallpaper",
                "A company logo",
                "A type of keyboard"
            ],
            answer: 0,
            explanation: "Requirements describe what a system must do or how it should perform."
        },
        {
            question: "What is debugging?",
            options: [
                "Finding and fixing software errors",
                "Creating a marketing campaign",
                "Designing a poster",
                "Writing a business budget"
            ],
            answer: 0,
            explanation: "Debugging identifies and fixes errors in software."
        },
        {
            question: "What is the purpose of version control?",
            options: [
                "Tracking changes to project files",
                "Changing screen resolution",
                "Removing all project history",
                "Creating passwords"
            ],
            answer: 0,
            explanation: "Version control tracks changes and helps manage project history."
        },
        {
            question: "What is Agile development?",
            options: [
                "An iterative approach to software development",
                "A type of computer hardware",
                "A database query",
                "A graphic design format"
            ],
            answer: 0,
            explanation: "Agile uses iterative development and frequent feedback."
        }
    ],

    "python programming": [
        {
            question: "Which symbol starts a comment in Python?",
            options: ["//", "<!--", "#", "**"],
            answer: 2,
            explanation: "Python uses # to start a comment."
        },
        {
            question: "Which data type stores a sequence of items in Python?",
            options: ["list", "integer", "boolean", "float"],
            answer: 0,
            explanation: "A list stores an ordered collection of items."
        },
        {
            question: "Which keyword defines a function in Python?",
            options: ["function", "def", "create", "method"],
            answer: 1,
            explanation: "The def keyword defines a function."
        },
        {
            question: "Which data type stores True or False?",
            options: ["String", "Boolean", "Float", "List"],
            answer: 1,
            explanation: "Boolean values represent True or False."
        },
        {
            question: "What does a loop do?",
            options: [
                "Repeats a block of instructions",
                "Deletes a program",
                "Changes a computer screen",
                "Creates a database automatically"
            ],
            answer: 0,
            explanation: "Loops repeat instructions while a condition or sequence allows."
        }
    ]
};

/* CAREER INTEREST ALIASES */

const CAREER_ALIASES = [
    {
        name: "Web Development",
        terms: ["web development", "web developer", "website development", "frontend", "front-end", "backend", "back-end", "html", "css", "javascript"]
    },
    {
        name: "Graphic Design",
        terms: ["graphic design", "graphic designer", "visual design", "illustration", "photoshop", "illustrator"]
    },
    {
        name: "UI/UX Design",
        terms: ["ui/ux design", "ui ux", "ui design", "ux design", "user experience", "user interface", "product design"]
    },
    {
        name: "Data Science",
        terms: ["data science", "data scientist", "data analysis", "data analytics", "analytics"]
    },
    {
        name: "Digital Marketing",
        terms: ["digital marketing", "marketing", "seo", "social media marketing", "content marketing"]
    },
    {
        name: "Business",
        terms: ["business", "entrepreneurship", "business management", "business development", "sales"]
    },
    {
        name: "Database Management",
        terms: ["database management", "database", "sql", "database administrator"]
    },
    {
        name: "Software Engineering",
        terms: ["software engineering", "software development", "software testing", "quality assurance", "qa"]
    },
    {
        name: "Python Programming",
        terms: ["python programming", "python", "programming"]
    }
];

/* GENERAL HELPERS */

function cleanList(value) {
    return String(value || "")
        .split(",")
        .map(item => item.trim())
        .filter(item => item.length > 0);
}

function getLevelNumber(level) {
    return {
        Beginner: 1,
        Intermediate: 2,
        Advanced: 3
    }[level] || 1;
}

function getStudentProfile() {
    try {
        return JSON.parse(localStorage.getItem(PROFILE_KEY));
    } catch {
        return null;
    }
}

async function apiRequest(url, method = "GET", data = null) {
    const options = {
        method,
        headers: { "Content-Type": "application/json" }
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(API_BASE + url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Something went wrong.");
    }

    return result;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function parseArray(value) {
    try {
        if (Array.isArray(value)) return value;
        return JSON.parse(value || "[]");
    } catch {
        return [];
    }
}

function normalise(value) {
    return String(value || "").toLowerCase().trim();
}

function identifyCareer(interests) {
    const identified = [];

    (interests || []).forEach(interest => {
        const value = normalise(interest);

        if (!value) return;

        const match = CAREER_ALIASES.find(career =>
            career.terms.some(term =>
                value === term || value.includes(term)
            )
        );

        if (match && !identified.includes(match.name)) {
            identified.push(match.name);
        }
    });

    return identified;
}
/* OPPORTUNITY CARDS */

function makeOpportunityCard(opportunity, matchInfo = null, index = null) {
    const skillTags = (opportunity.skills || []).map(skill =>
        `<span class="tag">${escapeHTML(skill)}</span>`
    ).join("");

    let matchText = "";

    if (matchInfo) {
        const matched = matchInfo.matchingSkills.length
            ? matchInfo.matchingSkills.join(", ")
            : "No exact skill matches yet";

        matchText = `
            <div class="match-note">
                <strong>AI compatibility:</strong> ${matchInfo.score}%
                <br>
                <strong>Matching skills:</strong>
                ${escapeHTML(matched)}
                ${matchInfo.reason ? `
                    <p style="margin-top:10px;line-height:1.6;">
                        <strong>Why this matches:</strong>
                        ${escapeHTML(matchInfo.reason)}
                    </p>
                ` : ""}
                ${matchInfo.skillGaps?.length ? `
                    <p style="margin-top:10px;line-height:1.6;">
                        <strong>Skills to develop:</strong>
                        ${escapeHTML(matchInfo.skillGaps.join(", "))}
                    </p>
                ` : ""}
                ${matchInfo.suggestions?.length ? `
                    <div style="margin-top:10px;line-height:1.6;">
                        <strong>Improvement suggestions:</strong>
                        <ul style="padding-left:20px;margin-top:6px;">
                            ${matchInfo.suggestions.map(item =>
                                `<li>${escapeHTML(item)}</li>`
                            ).join("")}
                        </ul>
                    </div>
                ` : ""}
            </div>
        `;
    }

    const interviewButton = index !== null
        ? `<button type="button" class="button interview-button"
            data-interview-index="${index}">
            Prepare for Interview →
           </button>`
        : "";

    return `
        <article class="opportunity-card">
            <p class="company">${escapeHTML(opportunity.company)}</p>
            <h3>${escapeHTML(opportunity.title)}</h3>
            <p>${escapeHTML(opportunity.description || "")}</p>

            <div class="tag-row">
                <span class="tag">${escapeHTML(opportunity.type)}</span>
                <span class="tag">${escapeHTML(opportunity.level)}</span>
                ${skillTags}
            </div>

            ${matchText}
            ${interviewButton}
        </article>
    `;
}

/* INTERVIEW PREPARATION */

function prepareInterview(opportunity) {
    const profile = getStudentProfile();
    const skills = opportunity.skills || [];

    const career = selectedCareer ||
        identifyCareer(profile?.interests || [])[0] ||
        "your chosen career field";

    const careerQuestions = {
        "Web Development": [
            "How would you make a website responsive?",
            "What is the difference between HTML, CSS and JavaScript?",
            "How would you approach fixing a website that is not working correctly?"
        ],
        "Graphic Design": [
            "How do you choose colours and typography for a design?",
            "How do you respond to feedback on your designs?",
            "Can you explain the thinking behind a design project you have completed?"
        ],
        "UI/UX Design": [
            "How would you improve the experience of a difficult-to-use application?",
            "What is the difference between UI and UX?",
            "How would you use user feedback to improve a design?"
        ],
        "Data Science": [
            "How would you handle missing or inconsistent data?",
            "How do you explain a data finding to someone without a technical background?",
            "Which steps would you follow when analysing a new dataset?"
        ],
        "Digital Marketing": [
            "How would you plan a digital marketing campaign?",
            "How would you measure whether a campaign is successful?",
            "How would you identify the target audience for a product?"
        ],
        "Business": [
            "How would you identify a potential customer's needs?",
            "How would you approach solving a business problem?",
            "How would you prioritise tasks when working on a business project?"
        ],
        "Database Management": [
            "What is the purpose of database normalization?",
            "How would you maintain data accuracy?",
            "What is the difference between a primary key and a foreign key?"
        ],
        "Software Engineering": [
            "How would you approach testing a new software feature?",
            "Why is version control important in a team?",
            "How would you investigate a software bug?"
        ],
        "Python Programming": [
            "How would you break a programming problem into smaller steps?",
            "What is the purpose of functions in Python?",
            "How would you find and fix an error in your code?"
        ]
    };

    const questions = [
        `Tell us about yourself and why you are interested in ${career}.`,
        `Why are you interested in the ${opportunity.title} opportunity at ${opportunity.company}?`,
        ...(careerQuestions[career] || [
            `What interests you most about working in ${career}?`,
            "How would you approach learning a new skill in this field?",
            "How would you solve a challenge related to this career?"
        ]),
        ...skills.slice(0, 3).map(skill =>
            `Can you explain how you have used ${skill} or how you would apply it in this role?`
        ),
        "Describe a challenge you faced while learning or completing a project.",
        "What would you like to learn from this opportunity?",
        "Why do you think you would be a good fit for this role?"
    ];

    const tips = [
        `Learn about ${opportunity.company} and the work it does.`,
        `Review the responsibilities of the ${opportunity.title} role.`,
        `Revise important concepts related to ${career}.`,
        "Prepare examples from your coursework, personal projects or other experience.",
        "Practise explaining your answers clearly and confidently.",
        "Prepare a few thoughtful questions to ask the interviewer."
    ];

    let panel = document.getElementById("interviewPrepPanel");

    if (!panel) {
        panel = document.createElement("section");
        panel.id = "interviewPrepPanel";
        panel.className = "form-card";

        document.getElementById("recommendationSection")
            .appendChild(panel);
    }

    panel.innerHTML = `
        <div style="background:#182544;color:white;padding:28px;border-radius:13px;">
            <p style="letter-spacing:2px;color:#cbd5e8;font-size:12px;">
                HUNEXA CAREER SUPPORT
            </p>
            <h2 style="color:white;margin:10px 0;">
                Get Ready for Your Interview!
            </h2>
            <p style="color:#e1e7f2;">
                Your preparation guide for ${escapeHTML(opportunity.title)}.
            </p>
            <p style="color:#e1e7f2;">
                Career field: ${escapeHTML(career)}
            </p>
        </div>

        <h3 style="margin-top:28px;color:#182544;">
            Possible Interview Questions
        </h3>

        ${questions.map((question, index) => `
            <div style="
                display:flex;
                gap:14px;
                align-items:flex-start;
                padding:17px;
                margin:13px 0;
                background:#f5f7fc;
                border:1px solid #e5e9f2;
                border-radius:12px;
                line-height:1.6;
            ">
                <strong style="
                    min-width:30px;
                    height:30px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    background:#182544;
                    color:white;
                    border-radius:8px;
                ">${index + 1}</strong>
                <span>${escapeHTML(question)}</span>
            </div>
        `).join("")}

        <h3 style="margin-top:28px;color:#182544;">
            Preparation Tips
        </h3>

        ${tips.map((tip, index) => `
            <div style="
                padding:13px 5px;
                border-bottom:1px solid #e5e9f2;
                line-height:1.6;
            ">
                <strong>${index + 1}.</strong> ${escapeHTML(tip)}
            </div>
        `).join("")}

        <div style="text-align:center;margin-top:35px;">
            <h3 style="color:#182544;">Ready for Your Next Step?</h3>
            <p>Explore more opportunities with Hunexa.</p>

            <button type="button" id="interviewBackHome"
                style="
                    width:100%;
                    padding:16px;
                    margin-top:15px;
                    background:#182544;
                    color:white;
                    border:0;
                    border-radius:10px;
                    font-size:16px;
                    font-weight:bold;
                    cursor:pointer;
                ">
                ← Back to Home
            </button>
        </div>
    `;

    document.getElementById("interviewBackHome")
        .addEventListener("click", () => {
            window.location.href = "index.html";
        });

    panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* RECOMMENDATIONS */

async function showRecommendations(profile) {
    const section = document.getElementById("recommendationSection");
    const list = document.getElementById("recommendationList");
    const intro = document.getElementById("recommendationIntro");

    if (!section || !list || !intro) return;

    section.classList.remove("hidden");

    intro.textContent =
        "Hunexa AI is analysing your skills, interests and experience level...";

    if (!profile || !profile.id) {
        list.innerHTML =
            '<div class="empty-state">Please register your profile first.</div>';
        return;
    }

    list.innerHTML = '<p>Finding the best opportunities for your profile...</p>';

    try {
        // FIRST: Try Gemini AI-powered recommendations.
        const aiResult = await apiRequest(
            "/api/ai-recommendations/" + profile.id
        );

        if (aiResult.source === "gemini" &&
            Array.isArray(aiResult.recommendations)) {

            currentRecommendations = aiResult.recommendations.map(item => {
                const opportunity = item.opportunity || {};

                return {
                    opportunity: {
                        id: opportunity.id,
                        company: opportunity.business_name || "Business",
                        title: opportunity.title || "Opportunity",
                        type: opportunity.type || "Opportunity",
                        level: opportunity.experience_level || "Not specified",
                        skills: parseArray(opportunity.required_skills),
                        description: opportunity.description || ""
                    },
                    matchingSkills: Array.isArray(item.matched_skills)
                        ? item.matched_skills
                        : [],
                    score: Number(item.compatibility_score) || 0,
                    reason: item.reason || "",
                    skillGaps: Array.isArray(item.skill_gaps)
                        ? item.skill_gaps
                        : [],
                    suggestions: Array.isArray(item.improvement_suggestions)
                        ? item.improvement_suggestions
                        : []
                };
            });

            intro.textContent = aiResult.summary ||
                "These opportunities were selected by Hunexa AI based on your profile.";

            if (currentRecommendations.length === 0) {
                list.innerHTML =
                    '<div class="empty-state">No suitable opportunities are available right now. Please check again later.</div>';
                return;
            }

            list.innerHTML = currentRecommendations.map((item, index) =>
                makeOpportunityCard(item.opportunity, item, index)
            ).join("");

            return;
        }

        throw new Error("AI recommendations were not returned in the expected format.");

    } catch (aiError) {
        // FALLBACK: Keep the existing rule-based recommendation system working.
        console.warn("Hunexa AI recommendations unavailable. Using standard matching:", aiError.message);

        intro.textContent =
            "AI recommendations are temporarily unavailable. Showing opportunities matched using your skills and experience level.";

        try {
            const opportunities = await apiRequest(
                "/api/recommendations/" + profile.id
            );

            const studentCareers = identifyCareer(profile.interests || []);

            currentRecommendations = opportunities.map(opportunity => {
                const requiredSkills = parseArray(opportunity.required_skills);
                const matchedSkills = parseArray(opportunity.matched_skills);

                const skillScore = requiredSkills.length
                    ? matchedSkills.length / requiredSkills.length
                    : 0;

                const levelDifference = Math.abs(
                    getLevelNumber(profile.level || profile.experienceLevel) -
                    getLevelNumber(opportunity.experience_level)
                );

                const levelScore = levelDifference === 0
                    ? 1
                    : levelDifference === 1
                        ? 0.6
                        : 0.2;

                const opportunityText = normalise([
                    opportunity.title,
                    opportunity.type,
                    opportunity.description,
                    opportunity.business_name,
                    ...requiredSkills
                ].join(" "));

                const interestMatch = studentCareers.some(career => {
                    const careerData = CAREER_ALIASES.find(
                        item => item.name === career
                    );

                    return careerData && careerData.terms.some(term =>
                        opportunityText.includes(term)
                    );
                });

                const interestScore = interestMatch ? 1 : 0;

                // Skills 50%, experience 20%, interests 30%.
                const score = Math.round(
                    (skillScore * 50) +
                    (levelScore * 20) +
                    (interestScore * 30)
                );

                return {
                    opportunity: {
                        id: opportunity.id,
                        company: opportunity.business_name,
                        title: opportunity.title,
                        type: opportunity.type,
                        level: opportunity.experience_level,
                        skills: requiredSkills,
                        description: opportunity.description
                    },
                    matchingSkills: matchedSkills,
                    score,
                    reason: "",
                    skillGaps: [],
                    suggestions: []
                };
            });

            currentRecommendations.sort((a, b) => b.score - a.score);

            if (currentRecommendations.length === 0) {
                list.innerHTML =
                    '<div class="empty-state">No opportunities available yet. Please check again later.</div>';
                return;
            }

            list.innerHTML = currentRecommendations.slice(0, 6).map((item, index) =>
                makeOpportunityCard(item.opportunity, item, index)
            ).join("");

        } catch (fallbackError) {
            list.innerHTML =
                '<div class="empty-state">' +
                escapeHTML(fallbackError.message) + '</div>';
        }
    }
}
/* ASSESSMENT SETUP */

function setupCareerChoices(profile) {
    const select = document.getElementById("careerChoice");
    if (!select) return;

    const careers = identifyCareer(profile.interests || []);

    select.innerHTML = "";

    if (careers.length === 0) {
        select.innerHTML = `
            <option value="General Interest">Other / General Interest</option>
        `;
        return;
    }

    careers.forEach(career => {
        const option = document.createElement("option");
        option.value = career;
        option.textContent = career;
        select.appendChild(option);
    });
}

function getQuestionsForCareer(career) {
    return QUESTION_BANK[career.toLowerCase()] || [
        {
            question: `What is one important first step when exploring a career in ${career}?`,
            options: [
                "Understand the field and its requirements",
                "Avoid learning new skills",
                "Ignore the needs of employers",
                "Apply without reading the role"
            ],
            answer: 0,
            explanation: "Understanding a career field and its requirements helps you plan your learning."
        },
        {
            question: "Why is practical experience useful?",
            options: [
                "It helps apply knowledge to real situations",
                "It removes the need to learn",
                "It guarantees every job",
                "It replaces communication"
            ],
            answer: 0,
            explanation: "Practical experience helps turn knowledge into usable skills."
        },
        {
            question: "What is a useful way to improve in a new field?",
            options: [
                "Practise and learn from feedback",
                "Avoid all feedback",
                "Never try new tasks",
                "Ignore mistakes"
            ],
            answer: 0,
            explanation: "Practice and feedback help develop skills over time."
        },
        {
            question: "Why should you understand an opportunity before applying?",
            options: [
                "To check its responsibilities and requirements",
                "To avoid reading its description",
                "To skip preparation",
                "To ignore its skills"
            ],
            answer: 0,
            explanation: "Understanding the opportunity helps you decide whether it suits your goals."
        },
        {
            question: "What is a good way to demonstrate your abilities?",
            options: [
                "Show relevant projects or examples",
                "Make unsupported claims",
                "Avoid explaining your work",
                "Ignore the role requirements"
            ],
            answer: 0,
            explanation: "Relevant examples help demonstrate what you can do."
        }
    ];
}

function startAssessment() {
    const careerSelect = document.getElementById("careerChoice");
    selectedCareer = careerSelect.value;

    if (!selectedCareer) {
        alert("Please choose a career field first.");
        return;
    }

    assessmentQuestions = getQuestionsForCareer(selectedCareer);
    assessmentAnswers = [];
    currentQuestionIndex = 0;
    selectedAnswer = null;

    document.getElementById("assessmentIntro").classList.add("hidden");
    document.getElementById("assessmentResults").classList.add("hidden");
    document.getElementById("recommendationSection").classList.add("hidden");
    document.getElementById("assessmentSection").classList.remove("hidden");

    const interviewPanel = document.getElementById("interviewPrepPanel");
    if (interviewPanel) interviewPanel.remove();

    showAssessmentQuestion();

    document.getElementById("assessmentSection")
        .scrollIntoView({ behavior: "smooth", block: "start" });
}

function showAssessmentQuestion() {
    const question = assessmentQuestions[currentQuestionIndex];

    selectedAnswer = null;

    document.getElementById("assessmentTitle").textContent =
        selectedCareer + " Assessment";

    document.getElementById("assessmentProgress").textContent =
        `Question ${currentQuestionIndex + 1} of ${assessmentQuestions.length}`;

    const progress = (
        currentQuestionIndex / assessmentQuestions.length
    ) * 100;

    document.getElementById("assessmentProgressBar")
        .style.width = progress + "%";

    document.getElementById("assessmentQuestion").innerHTML = `
        <h3 style="color:#182544;margin:22px 0;line-height:1.5;">
            ${escapeHTML(question.question)}
        </h3>

        <div style="display:grid;gap:13px;margin-bottom:30px;">
            ${question.options.map((option, index) => `
                <button type="button"
                    class="assessment-option"
                    data-answer="${index}"
                    style="
                        width:100%;
                        padding:16px;
                        text-align:left;
                        background:white;
                        border:1px solid #dce2ed;
                        border-radius:10px;
                        cursor:pointer;
                        color:#182544;
                        line-height:1.5;
                    ">
                    ${String.fromCharCode(65 + index)}. ${escapeHTML(option)}
                </button>
            `).join("")}
        </div>
    `;

    const nextButton = document.getElementById("nextQuestionBtn");

    nextButton.disabled = true;
    nextButton.style.marginTop = "25px";
    nextButton.style.display = "block";
    nextButton.style.width = "100%";

    nextButton.textContent =
        currentQuestionIndex === assessmentQuestions.length - 1
            ? "Finish Assessment"
            : "Next Question →";
}

function selectAssessmentAnswer(index) {
    selectedAnswer = index;

    document.querySelectorAll(".assessment-option").forEach(button => {
        const isSelected =
            Number(button.dataset.answer) === index;

        button.style.background = isSelected ? "#e8edf7" : "#ffffff";
        button.style.border = isSelected
            ? "2px solid #182544"
            : "1px solid #dce2ed";
    });

    document.getElementById("nextQuestionBtn").disabled = false;
}

function nextAssessmentQuestion() {
    if (selectedAnswer === null) return;

    assessmentAnswers.push(selectedAnswer);

    if (currentQuestionIndex < assessmentQuestions.length - 1) {
        currentQuestionIndex++;
        showAssessmentQuestion();
    } else {
        showAssessmentResults();
    }
}

/* ASSESSMENT RESULTS */

async function showAssessmentResults() {
    const correctCount = assessmentAnswers.filter(
        (answer, index) =>
            answer === assessmentQuestions[index].answer
    ).length;

    const assessmentScore = Math.round(
        correctCount / assessmentQuestions.length * 100
    );

    const strengths = assessmentQuestions
        .filter((question, index) =>
            assessmentAnswers[index] === question.answer
        )
        .map(question => question.explanation);

    const improvements = assessmentQuestions
        .filter((question, index) =>
            assessmentAnswers[index] !== question.answer
        )
        .map(question => question.explanation);

    document.getElementById("assessmentSection").classList.add("hidden");

    const results = document.getElementById("assessmentResults");
    const content = document.getElementById("assessmentResultContent");

    results.classList.remove("hidden");

    let performanceMessage;

    if (assessmentScore >= 80) {
        performanceMessage =
            "Excellent work! You demonstrated a strong understanding of this field.";
    } else if (assessmentScore >= 60) {
        performanceMessage =
            "Good effort! You have a useful foundation and can continue developing your knowledge.";
    } else {
        performanceMessage =
            "This is a starting point. Review the topics below and keep practising.";
    }

    content.innerHTML = `
        <div style="
            background:#f5f7fc;
            padding:25px;
            border-radius:13px;
            text-align:center;
            margin:22px 0;
        ">
            <p style="color:#68748a;">Your ${escapeHTML(selectedCareer)} assessment score</p>
            <h2 style="font-size:42px;color:#182544;margin:10px 0;">
                ${assessmentScore}%
            </h2>
            <p>${correctCount} out of ${assessmentQuestions.length} correct answers</p>
        </div>

        <p style="line-height:1.7;">${escapeHTML(performanceMessage)}</p>

        <h3 style="color:#182544;margin-top:25px;">Your Strengths</h3>

        ${strengths.length
            ? strengths.map(item => `
                <div style="padding:13px;margin:10px 0;background:#f5f7fc;border-radius:10px;line-height:1.6;">
                    ${escapeHTML(item)}
                </div>
            `).join("")
            : "<p>Keep practising to build your knowledge in this field.</p>"
        }

        <h3 style="color:#182544;margin-top:25px;">Areas to Improve</h3>

        ${improvements.length
            ? improvements.map(item => `
                <div style="padding:13px;margin:10px 0;background:#f5f7fc;border-radius:10px;line-height:1.6;">
                    ${escapeHTML(item)}
                </div>
            `).join("")
            : "<p>Great job! Continue building on your current knowledge.</p>"
        }

        <p style="color:#68748a;margin-top:20px;line-height:1.6;">
            This assessment measures your answers to the questions.
            It is separate from your opportunity compatibility score.
        </p>
    `;

    document.getElementById("assessmentProgressBar").style.width = "100%";

    results.scrollIntoView({ behavior: "smooth", block: "start" });

    await showRecommendations(getStudentProfile());
}

/* STUDENT PROFILE DISPLAY */

function fillStudentForm(profile) {
    document.getElementById("studentName").value = profile.name || "";
    document.getElementById("studentEmail").value = profile.email || "";
    document.getElementById("education").value = profile.education || "";
    document.getElementById("experienceLevel").value =
        profile.level || profile.experienceLevel || "Beginner";

    document.getElementById("skills").value =
        (profile.skills || []).join(", ");

    document.getElementById("interests").value =
        (profile.interests || []).join(", ");
}

function showAssessmentJourney(profile) {
    const journey = document.getElementById("assessmentJourney");
    if (!journey) return;

    journey.classList.remove("hidden");

    setupCareerChoices(profile);

    document.getElementById("assessmentIntro").classList.remove("hidden");
    document.getElementById("assessmentSection").classList.add("hidden");
    document.getElementById("assessmentResults").classList.add("hidden");
    document.getElementById("recommendationSection").classList.add("hidden");
}

function hideStudentJourney() {
    const journey = document.getElementById("assessmentJourney");
    if (journey) journey.classList.add("hidden");

    const panel = document.getElementById("interviewPrepPanel");
    if (panel) panel.remove();

    const recommendationSection =
        document.getElementById("recommendationSection");

    if (recommendationSection) {
        recommendationSection.classList.add("hidden");
    }

    currentRecommendations = [];
}

/* STUDENT REGISTRATION AND ENTRY OPTIONS */

async function setupStudentForm() {
    const form = document.getElementById("studentForm");
    if (!form) return;

    const message = document.getElementById("studentMessage");

    const entryOptions =
        document.getElementById("studentEntryOptions");

    const returningSection =
        document.getElementById("returningStudentSection");

    const newStudentBtn =
        document.getElementById("newStudentBtn");

    const returningStudentBtn =
        document.getElementById("returningStudentBtn");

    const findStudentBtn =
        document.getElementById("findStudentBtn");

    const cancelRegistrationBtn =
        document.getElementById("cancelRegistrationBtn");

    const returningEmail =
        document.getElementById("returningStudentEmail");

    const returningMessage =
        document.getElementById("returningStudentMessage");

    // IMPORTANT: Never automatically display a saved or last registered profile.
    form.style.display = "none";

    if (entryOptions) entryOptions.style.display = "block";
    if (returningSection) returningSection.style.display = "none";

    hideStudentJourney();

    let activeProfile = null;

    // NEW REGISTRATION
    if (newStudentBtn) {
        newStudentBtn.addEventListener("click", function() {
            isReturningStudent = false;
            activeProfile = null;

            localStorage.removeItem(PROFILE_KEY);
            currentRecommendations = [];

            form.reset();
            form.style.display = "block";

            if (entryOptions) entryOptions.style.display = "none";
            if (returningSection) returningSection.style.display = "none";

            hideStudentJourney();

            if (message) {
                message.textContent =
                    "Enter your details to register as a new student.";
            }

            document.getElementById("studentName").focus();
        });
    }

    // ALREADY REGISTERED
    if (returningStudentBtn) {
        returningStudentBtn.addEventListener("click", function() {
            if (entryOptions) entryOptions.style.display = "none";
            if (returningSection) returningSection.style.display = "block";

            if (returningMessage) returningMessage.textContent = "";

            if (returningEmail) returningEmail.focus();
        });
    }

    // FIND EXISTING STUDENT USING EMAIL
    if (findStudentBtn) {
        findStudentBtn.addEventListener("click", async function() {
            const email = returningEmail.value.trim();

            if (!email) {
                returningMessage.textContent =
                    "Please enter your registered email.";
                return;
            }

            returningMessage.textContent = "Finding your profile...";
            findStudentBtn.disabled = true;

            try {
                const student = await apiRequest(
                    "/api/students/by-email/" + encodeURIComponent(email)
                );

                activeProfile = {
                    id: student.id,
                    name: student.name,
                    email: student.email,
                    education: student.education,
                    skills: parseArray(student.skills),
                    interests: parseArray(student.interests),
                    level: student.experience_level || "Beginner",
                    experienceLevel: student.experience_level || "Beginner"
                };

                isReturningStudent = true;

                localStorage.setItem(
                    PROFILE_KEY,
                    JSON.stringify(activeProfile)
                );

                fillStudentForm(activeProfile);

                returningSection.style.display = "none";
                form.style.display = "block";

                if (message) {
                    message.textContent =
                        "Welcome back! Your profile has been loaded.";
                }

                showAssessmentJourney(activeProfile);

                document.getElementById("assessmentJourney")
                    .scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

            } catch (error) {
                returningMessage.textContent = error.message;
            } finally {
                findStudentBtn.disabled = false;
            }
        });
    }

    // ALLOW ENTER KEY IN EMAIL FIELD
    if (returningEmail) {
        returningEmail.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                findStudentBtn.click();
            }
        });
    }

    // CANCEL REGISTRATION AND RETURN TO ENTRY OPTIONS
    if (cancelRegistrationBtn) {
        cancelRegistrationBtn.addEventListener("click", function() {
            form.reset();
            form.style.display = "none";

            if (entryOptions) entryOptions.style.display = "block";
            if (returningSection) returningSection.style.display = "none";

            hideStudentJourney();

            isReturningStudent = false;
            activeProfile = null;

            if (message) message.textContent = "";
        });
    }

    // SAVE NEW PROFILE OR UPDATE EXISTING PROFILE
    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const profile = {
            name: document.getElementById("studentName").value.trim(),
            email: document.getElementById("studentEmail").value.trim(),
            education: document.getElementById("education").value.trim(),
            level: document.getElementById("experienceLevel").value,
            skills: cleanList(document.getElementById("skills").value),
            interests: cleanList(document.getElementById("interests").value)
        };

        if (!profile.name || !profile.email) {
            message.textContent = "Please enter your name and email.";
            return;
        }

        if (profile.skills.length === 0) {
            message.textContent = "Please enter at least one skill.";
            return;
        }

        if (profile.interests.length === 0) {
            message.textContent = "Please enter at least one career interest.";
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        try {
            let result;

            if (isReturningStudent && activeProfile && activeProfile.id) {
                // Update the existing database record.
                result = await apiRequest(
                    "/api/students/" + activeProfile.id,
                    "PUT",
                    {
                        name: profile.name,
                        email: profile.email,
                        education: profile.education,
                        skills: profile.skills,
                        interests: profile.interests,
                        experience_level: profile.level
                    }
                );

                profile.id = activeProfile.id;

                message.textContent =
                    "Your profile has been updated successfully!";
            } else {
                // Create a completely new database record.
                result = await apiRequest(
                    "/api/students",
                    "POST",
                    {
                        name: profile.name,
                        email: profile.email,
                        education: profile.education,
                        skills: profile.skills,
                        interests: profile.interests,
                        experience_level: profile.level
                    }
                );

                profile.id = result.id;

                message.textContent =
                    "Profile saved successfully! Choose a career field for your assessment.";
            }

            profile.experienceLevel = profile.level;

            activeProfile = profile;

            localStorage.setItem(
                PROFILE_KEY,
                JSON.stringify(profile)
            );

            showAssessmentJourney(profile);

            document.getElementById("assessmentJourney")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

        } catch (error) {
            message.textContent = error.message;
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });

    // START ASSESSMENT
    const startButton =
        document.getElementById("startAssessmentBtn");

    if (startButton) {
        startButton.addEventListener("click", startAssessment);
    }

    // SELECT ASSESSMENT ANSWERS
    const questionContainer =
        document.getElementById("assessmentQuestion");

    if (questionContainer) {
        questionContainer.addEventListener("click", function(event) {
            const button = event.target.closest("[data-answer]");
            if (!button) return;

            selectAssessmentAnswer(Number(button.dataset.answer));
        });
    }

    // NEXT QUESTION
    const nextButton =
        document.getElementById("nextQuestionBtn");

    if (nextButton) {
        nextButton.addEventListener("click", nextAssessmentQuestion);
    }

    // VIEW RECOMMENDATIONS
    const viewRecommendationsBtn =
        document.getElementById("viewRecommendationsBtn");

    if (viewRecommendationsBtn) {
        viewRecommendationsBtn.addEventListener("click", function() {
            const section =
                document.getElementById("recommendationSection");

            if (section) {
                section.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    }

    // INTERVIEW PREPARATION BUTTONS
    const recommendationList =
        document.getElementById("recommendationList");

    if (recommendationList) {
        recommendationList.addEventListener("click", function(event) {
            const button = event.target.closest("[data-interview-index]");
            if (!button) return;

            const index = Number(button.dataset.interviewIndex);
            const selected = currentRecommendations[index];

            if (selected) {
                prepareInterview(selected.opportunity);
            }
        });
    }
}

/* BUSINESS OPPORTUNITY POSTING */

function setupOpportunityForm() {
    const form = document.getElementById("opportunityForm");
    if (!form) return;

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const opportunity = {
            business_name: document.getElementById("companyName").value.trim(),
            title: document.getElementById("opportunityTitle").value.trim(),
            type: document.getElementById("opportunityType").value,
            experience_level: document.getElementById("opportunityLevel").value,
            required_skills: cleanList(
                document.getElementById("requiredSkills").value
            ),
            description: document.getElementById("opportunityDescription").value.trim()
        };

        const message =
            document.getElementById("opportunityMessage");

        if (opportunity.required_skills.length === 0) {
            message.textContent =
                "Please enter at least one required skill.";
            return;
        }

        try {
            await apiRequest("/api/opportunities", "POST", opportunity);

            message.textContent =
                "Opportunity posted successfully! Returning to homepage...";

            setTimeout(function() {
                window.location.href = "index.html";
            }, 1200);

        } catch (error) {
            message.textContent = error.message;
        }
    });
}

/* DISPLAY ALL OPPORTUNITIES */

async function displayAllOpportunities() {
    const list = document.getElementById("allOpportunityList");
    if (!list) return;

    try {
        const rows = await apiRequest("/api/opportunities");

        const opportunities = rows.map(row => ({
            id: row[0],
            company: row[1],
            title: row[2],
            type: row[3],
            level: row[4],
            skills: parseArray(row[5]),
            description: row[6]
        }));

        if (opportunities.length === 0) {
            list.innerHTML =
                '<div class="empty-state">There are no opportunities available yet.</div>';
            return;
        }

        list.innerHTML = opportunities.map(opportunity =>
            makeOpportunityCard(opportunity)
        ).join("");

    } catch (error) {
        list.innerHTML =
            '<div class="empty-state">' +
            escapeHTML(error.message) + '</div>';
    }
}

/* START HUNEXA */

document.addEventListener("DOMContentLoaded", function() {
    setupStudentForm();
    setupOpportunityForm();
    displayAllOpportunities();
});