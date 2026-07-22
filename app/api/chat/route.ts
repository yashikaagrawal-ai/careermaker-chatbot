import { NextRequest, NextResponse } from "next/server";

const faqSections = [
  {
    id: "general",
    title: "General / Platform",
    questions: [
      {
        id: "1",
        question: "What is CareerMaker.ai?",
        answer: {
          intro: "CareerMaker.ai brings your entire job search into one platform.",
          points: [
            "📄 Build a polished, ATS-friendly resume",
            "✍️ Generate tailored cover letters",
            "📊 Check your ATS match score for any job",
            "🎯 Prep for interviews and grow your network",
          ],
        },
      },
      {
        id: "2",
        question: "Who is CareerMaker for?",
        answer: {
          intro: "Built for anyone actively working on their career, at any stage.",
          points: [
            "🎓 Freshers — build your first strong resume",
            "💼 Experienced professionals — reposition your experience for a new role",
            "🔄 Career-switchers — reframe past work for a new field",
          ],
        },
      },
      {
        id: "3",
        question: "Does CareerMaker help me get visibility with recruiters?",
        answer: {
          intro: "Getting noticed comes down to clarity and keyword alignment.",
          points: [
            "Resume AI structures your profile so key skills stand out immediately",
            "ATS Match shows exactly which keywords recruiting systems scan for",
            "Nothing important gets buried or missed",
          ],
        },
      },
    ],
  },
  {
    id: "resume-ai",
    title: "Resume AI",
    questions: [
      {
        id: "4",
        question: "How does Resume AI work?",
        answer: {
          intro: "Resume AI turns your details into a polished, professional resume in minutes.",
          points: [
            "Share your work history, skills, and target role",
            "Get a resume structured the way hiring managers actually read",
            "No manual formatting or rewording needed",
          ],
        },
      },
      {
        id: "5",
        question: "Are the resumes ATS-friendly?",
        answer: {
          intro: "Yes — every resume is built to pass through Applicant Tracking Systems cleanly.",
          points: [
            "No tables, graphics, or formatting quirks that confuse scanners",
            "Structured so a real person reviews it, not filtered out",
          ],
        },
      },
    ],
  },
  {
    id: "cover-letter-ai",
    title: "Cover Letter AI",
    questions: [
      {
        id: "6",
        question: "How does Cover Letter AI work?",
        answer: {
          intro: "Cover Letter AI drafts a letter tailored to the exact job you're applying for.",
          points: [
            "Pulls directly from your resume",
            "Connects your experience to the role's specific requirements",
            "Not a generic template — reads like you understood the posting",
          ],
        },
      },
    ],
  },
  {
    id: "ats-match",
    title: "ATS Match",
    questions: [
      {
        id: "7",
        question: "How do I check my resume's ATS score?",
        answer: {
          intro: "Upload your resume and the job description to get an instant match analysis.",
          points: [
            "Compared across 8 parameters: technical skills, soft skills, industry, experience, core function, education, certifications, location",
            "Get an overall match percentage in seconds",
            "See a clear breakdown of strengths and gaps",
          ],
        },
      },
      {
        id: "8",
        question: "How do I improve my score? Does it show missing keywords?",
        answer: {
          intro: "You get a full, detailed breakdown — not just a number.",
          points: [
            "Executive summary of key strengths and critical gaps",
            "Score chart comparing what you achieved vs. maximum possible, per category",
            "Keyword-level breakdown of exactly what's missing from the job description",
            "Specific recommendations — like certifications to add or how to reframe existing experience",
            "Radar chart comparing your profile against expected thresholds",
          ],
        },
      },
    ],
  },
  {
    id: "coaching",
    title: "Career Coaching & Sessions",
    questions: [
      {
        id: "9",
        question: "What does the 1:1 call cover?",
        answer: {
          intro: "A focused session built around your specific goals.",
          points: [
            "Personalized resume review",
            "Career strategy guidance",
            "Interview prep based on where you're headed next",
          ],
        },
      },
      {
        id: "10",
        question: "What is the LinkedIn Masterclass?",
        answer: {
          intro: "A guided session to make your LinkedIn profile actually work for you.",
          points: [
            "Optimize how your profile reads",
            "Grow your network intentionally",
            "Show up in front of the recruiters searching for someone like you",
          ],
        },
      },
      {
        id: "11",
        question: "How do I book a session?",
        answer: {
          intro: "Booking takes less than a minute.",
          points: [
            "Go to the Pricing page, or",
            "Click Contact Us at the top of the site",
            "We'll get a session scheduled for you",
          ],
        },
      },
    ],
  },
  {
    id: "pricing",
    title: "Pricing & Billing",
    questions: [
      {
        id: "12",
        question: "Do you offer student discounts?",
        answer: {
          intro: "Yes — students save on every plan.",
          points: [
            "50% off with a valid student ID",
            "Apply directly on the Pricing page or contact support",
          ],
        },
      },
      {
        id: "13",
        question: "What payment methods do you accept?",
        answer: {
          intro: "We keep payments simple.",
          points: ["UPI accepted", "All major debit and credit cards accepted"],
        },
      },
    ],
  },
];

export async function GET() {
  const sectionsOnly = faqSections.map((s) => ({ id: s.id, title: s.title }));
  return NextResponse.json({ sections: sectionsOnly });
}

export async function POST(req: NextRequest) {
  try {
    const { sectionId, questionId } = await req.json();

    const section = faqSections.find((s) => s.id === sectionId);
    if (!section) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }

    if (!questionId) {
      const questionsOnly = section.questions.map((q) => ({ id: q.id, question: q.question }));
      return NextResponse.json({ questions: questionsOnly });
    }

    const match = section.questions.find((q) => q.id === questionId);
    if (!match) {
      return NextResponse.json({ answer: { intro: "Sorry, I don't have an answer for that.", points: [] } });
    }

    return NextResponse.json({ answer: match.answer });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}