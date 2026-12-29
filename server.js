require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const gemini = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
    : null;
const express = require("express");
const path = require("path");

const {
    initializeDatabase,
    getDatabase,
    saveDatabase
} = require("./database");

const app = express();
const PORT = 3000;

app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, OPTIONS"
    );
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function getStudentByEmail(email) {
    const db = getDatabase();
    const statement = db.prepare(
        "SELECT * FROM students WHERE LOWER(email) = LOWER(?)"
    );

    statement.bind([email.trim()]);

    let student = null;

    if (statement.step()) {
        student = statement.getAsObject();
    }

    statement.free();
    return student;
}

app.get("/api/status", (req, res) => {
    res.json({
        message: "Hunexa backend is running!"
    });
});

// Register a new student
app.post("/api/students", (req, res) => {
    const db = getDatabase();

    const {
        name,
        email,
        education,
        skills,
        interests,
        experience_level
    } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            error: "Name and email are required."
        });
    }

    if (getStudentByEmail(email)) {
        return res.status(409).json({
            error: "This email is already registered. Please use the returning student option."
        });
    }

    try {
        db.run(
            `INSERT INTO students
            (name, email, education, skills, interests, experience_level)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                name.trim(),
                email.trim(),
                education || "",
                JSON.stringify(skills || []),
                JSON.stringify(interests || []),
                experience_level || "Beginner"
            ]
        );

        saveDatabase();

        const result = db.exec(
            "SELECT last_insert_rowid() AS id"
        );

        const studentId = result[0].values[0][0];

        res.status(201).json({
            message: "Student registered successfully!",
            id: studentId
        });
    } catch (error) {
        res.status(400).json({
            error: "Registration failed. Email may already exist."
        });
    }
});

// Find an existing student using their email
app.get("/api/students/by-email/:email", (req, res) => {
    const email = decodeURIComponent(req.params.email || "");

    if (!email.trim()) {
        return res.status(400).json({
            error: "Please enter your registered email."
        });
    }

    const student = getStudentByEmail(email);

    if (!student) {
        return res.status(404).json({
            error: "No student was found with this email."
        });
    }

    res.json(student);
});

// Update an existing student profile
app.put("/api/students/:id", (req, res) => {
    const db = getDatabase();
    const studentId = Number(req.params.id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
        return res.status(400).json({
            error: "Invalid student ID."
        });
    }

    const {
        name,
        email,
        education,
        skills,
        interests,
        experience_level
    } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            error: "Name and email are required."
        });
    }

    try {
        const existingStudent = db.exec(
            "SELECT id FROM students WHERE id = " + studentId
        );

        if (!existingStudent.length || !existingStudent[0].values.length) {
            return res.status(404).json({
                error: "Student not found."
            });
        }

        const emailOwner = getStudentByEmail(email);

        if (emailOwner && Number(emailOwner.id) !== studentId) {
            return res.status(409).json({
                error: "This email is already used by another student."
            });
        }

        db.run(
            `UPDATE students
            SET name = ?,
                email = ?,
                education = ?,
                skills = ?,
                interests = ?,
                experience_level = ?
            WHERE id = ?`,
            [
                name.trim(),
                email.trim(),
                education || "",
                JSON.stringify(skills || []),
                JSON.stringify(interests || []),
                experience_level || "Beginner",
                studentId
            ]
        );

        saveDatabase();

        res.json({
            message: "Student profile updated successfully!",
            id: studentId
        });
    } catch (error) {
        res.status(400).json({
            error: "Could not update student profile."
        });
    }
});

// View registered students
app.get("/api/students", (req, res) => {
    const db = getDatabase();
    const result = db.exec("SELECT * FROM students");

    res.json(result.length ? result[0].values : []);
});

// Post an opportunity
app.post("/api/opportunities", (req, res) => {
    const db = getDatabase();

    const {
        business_name,
        title,
        type,
        experience_level,
        required_skills,
        description
    } = req.body;

    if (!business_name || !title) {
        return res.status(400).json({
            error: "Business name and title are required."
        });
    }

    try {
        db.run(
            `INSERT INTO opportunities
            (business_name, title, type, experience_level, required_skills, description)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                business_name,
                title,
                type || "Internship",
                experience_level || "Beginner",
                JSON.stringify(required_skills || []),
                description || ""
            ]
        );

        saveDatabase();

        res.status(201).json({
            message: "Opportunity posted successfully!"
        });
    } catch (error) {
        res.status(400).json({
            error: "Could not post opportunity."
        });
    }
});

// View opportunities
app.get("/api/opportunities", (req, res) => {
    const db = getDatabase();
    const result = db.exec("SELECT * FROM opportunities");

    res.json(result.length ? result[0].values : []);
});

// Get recommendations for a student
app.get("/api/recommendations/:studentId", (req, res) => {
    const db = getDatabase();
    const studentId = Number(req.params.studentId);

    if (!Number.isInteger(studentId) || studentId <= 0) {
        return res.status(400).json({
            error: "Invalid student ID."
        });
    }

    const studentResult = db.exec(
        "SELECT * FROM students WHERE id = " + studentId
    );

    if (!studentResult.length || !studentResult[0].values.length) {
        return res.status(404).json({
            error: "Student not found."
        });
    }

    const student = Object.fromEntries(
        studentResult[0].columns.map((column, index) => [
            column,
            studentResult[0].values[0][index]
        ])
    );

    let studentSkills = [];

    try {
        studentSkills = JSON.parse(student.skills || "[]")
            .map(skill => String(skill).toLowerCase());
    } catch (error) {
        studentSkills = [];
    }

    const opportunitiesResult = db.exec(
        "SELECT * FROM opportunities"
    );

    if (!opportunitiesResult.length) {
        return res.json([]);
    }

    const opportunities = opportunitiesResult[0].values.map(row => {
        const opportunity = Object.fromEntries(
            opportunitiesResult[0].columns.map((column, index) => [
                column,
                row[index]
            ])
        );

        let requiredSkills = [];

        try {
            requiredSkills = JSON.parse(
                opportunity.required_skills || "[]"
            );
        } catch (error) {
            requiredSkills = [];
        }

        const matchedSkills = requiredSkills.filter(skill =>
            studentSkills.includes(String(skill).toLowerCase())
        );

        return {
            ...opportunity,
            matched_skills: matchedSkills,
            match_count: matchedSkills.length
        };
    });

    opportunities.sort((a, b) => b.match_count - a.match_count);

    res.json(opportunities);
});


// ==========================================
// AI-POWERED OPPORTUNITY RECOMMENDATIONS
// ==========================================

function parseStoredArray(value) {
    if (Array.isArray(value)) return value;

    try {
        const parsed = JSON.parse(value || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return String(value || "")
            .split(",")
            .map(item => item.trim())
            .filter(Boolean);
    }
}

app.get("/api/ai-recommendations/:studentId", async (req, res) => {
    try {
        if (!gemini) {
            return res.status(503).json({
                error: "Gemini API key is not configured."
            });
        }

        const studentId = Number(req.params.studentId);

        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                error: "Invalid student ID."
            });
        }

        const db = getDatabase();

        // Find student
        const studentResult = db.exec(
            "SELECT * FROM students WHERE id = " + studentId
        );

        if (!studentResult.length ||
            !studentResult[0].values.length) {
            return res.status(404).json({
                error: "Student not found."
            });
        }

        const student = Object.fromEntries(
            studentResult[0].columns.map((column, index) => [
                column,
                studentResult[0].values[0][index]
            ])
        );

        // Find available opportunities
        const opportunityResult = db.exec(
            "SELECT * FROM opportunities"
        );

        if (!opportunityResult.length ||
            !opportunityResult[0].values.length) {
            return res.json({
                source: "gemini",
                summary: "No opportunities are currently available.",
                recommendations: []
            });
        }

        const opportunities = opportunityResult[0].values.map(row => {
            const opportunity = Object.fromEntries(
                opportunityResult[0].columns.map((column, index) => [
                    column,
                    row[index]
                ])
            );

            return {
                id: opportunity.id,
                business_name: opportunity.business_name,
                title: opportunity.title,
                type: opportunity.type,
                experience_level: opportunity.experience_level,
                required_skills: parseStoredArray(
                    opportunity.required_skills
                ),
                description: opportunity.description
            };
        });

        // Only send relevant profile information to AI
        const studentProfile = {
            education: student.education,
            skills: parseStoredArray(student.skills),
            interests: parseStoredArray(student.interests),
            experience_level: student.experience_level
        };

        const prompt = `
You are Hunexa, an intelligent student career recommendation system.

Analyse the student profile and the actual opportunities provided.

STUDENT PROFILE:
${JSON.stringify(studentProfile)}

AVAILABLE OPPORTUNITIES:
${JSON.stringify(opportunities)}

YOUR TASK:
1. Recommend up to 6 suitable opportunities.
2. Consider skills, interests, education and experience level.
3. Beginners should receive realistic beginner-friendly opportunities.
4. Intermediate students can receive more challenging opportunities.
5. Explain why each opportunity suits the student.
6. Identify missing skills that the student could improve.
7. Never invent companies, opportunities or opportunity IDs.
8. Only recommend opportunities from the supplied list.

Return ONLY valid JSON in this format:

{
  "summary": "Short personalised assessment",
  "recommendations": [
    {
      "opportunity_id": 1,
      "compatibility_score": 85,
      "reason": "Why this opportunity matches",
      "matched_skills": ["HTML"],
      "skill_gaps": ["JavaScript"],
      "improvement_suggestions": [
        "Practise JavaScript fundamentals"
      ]
    }
  ]
}

Compatibility scores must be between 0 and 100.
Use only the actual opportunity IDs supplied.
`;

        // Ask Gemini to analyse the profile
        const response = await gemini.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                temperature: 0.2,
                maxOutputTokens: 2500
            }
        });

        const responseText = response.text;

        if (!responseText) {
            throw new Error("Gemini returned an empty response.");
        }

        const aiResult = JSON.parse(responseText);

        // Validate recommendations against the real database
        const validOpportunities = new Map(
            opportunities.map(item => [Number(item.id), item])
        );

        const recommendations = (
            Array.isArray(aiResult.recommendations)
                ? aiResult.recommendations
                : []
        )
            .filter(item =>
                validOpportunities.has(Number(item.opportunity_id))
            )
            .slice(0, 6)
            .map(item => ({
                opportunity: validOpportunities.get(
                    Number(item.opportunity_id)
                ),
                compatibility_score: Math.max(
                    0,
                    Math.min(100, Number(item.compatibility_score) || 0)
                ),
                reason: String(item.reason || ""),
                matched_skills: Array.isArray(item.matched_skills)
                    ? item.matched_skills
                    : [],
                skill_gaps: Array.isArray(item.skill_gaps)
                    ? item.skill_gaps
                    : [],
                improvement_suggestions:
                    Array.isArray(item.improvement_suggestions)
                        ? item.improvement_suggestions
                        : []
            }));

        res.json({
            source: "gemini",
            summary: String(aiResult.summary || ""),
            recommendations
        });

    } catch (error) {
        console.error("Hunexa AI error:", error.message);

        res.status(502).json({
            error: "AI recommendations could not be generated. Please try again."
        });
    }
});

// Start server
async function startServer() {
    await initializeDatabase();

    app.listen(PORT, () => {
        console.log(`Hunexa is running at http://localhost:${PORT}`);
    });
}

startServer().catch(error => {
    console.error("Could not start Hunexa:", error);
});
