import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  Table, 
  TableRow, 
  TableCell, 
  HeadingLevel, 
  WidthType, 
  AlignmentType, 
  BorderStyle,
  Header,
  Footer
} from "docx";
import { LessonPlan } from "../types";

export async function exportLessonPlanToDocx(plan: LessonPlan): Promise<Blob> {
  const tableHeaderCell = (text: string) => new TableCell({
    children: [new Paragraph({
      children: [new TextRun({ text, bold: true, color: "FFFFFF" })],
      alignment: AlignmentType.CENTER
    })],
    shading: { fill: "1E3A8A" }, // Navy
    margins: { top: 120, bottom: 120, left: 120, right: 120 }
  });

  const tableBodyCell = (text: string, bold = false) => new TableCell({
    children: [new Paragraph({
      children: [new TextRun({ text, bold })]
    })],
    margins: { top: 100, bottom: 100, left: 100, right: 100 }
  });

  // Table row for vocabularies
  const vocabRows = [
    new TableRow({
      children: [
        tableHeaderCell("English Term"),
        tableHeaderCell("Pronunciation"),
        tableHeaderCell("Vietnamese Meaning"),
        tableHeaderCell("Example"),
        tableHeaderCell("Teacher Explanation")
      ]
    }),
    ...plan.vocabularies.map(v => new TableRow({
      children: [
        tableBodyCell(v.englishTerm, true),
        tableBodyCell(v.pronunciation),
        tableBodyCell(v.vietnameseMeaning),
        tableBodyCell(v.exampleSentence),
        tableBodyCell(v.suggestedTeacherExplanation)
      ]
    }))
  ];

  const vocabTable = new Table({
    rows: vocabRows,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
      bottom: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
      left: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
      right: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 6, color: "E2E8F0" },
      insideVertical: { style: BorderStyle.SINGLE, size: 6, color: "E2E8F0" }
    }
  });

  // Build Activity nodes
  const createActivityDocNodes = (actKey: string, actData: any) => {
    return [
      new Paragraph({
        text: actData.title || `Activity: ${actKey}`,
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 200, after: 100 }
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Objective: ", bold: true }),
          new TextRun({ text: actData.objective })
        ],
        spacing: { after: 100 }
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Content / Task: ", bold: true }),
          new TextRun({ text: actData.content })
        ],
        spacing: { after: 100 }
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Expected Student Product: ", bold: true }),
          new TextRun({ text: actData.product })
        ],
        spacing: { after: 100 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "Implementation Steps:", bold: true })],
        spacing: { after: 100 }
      }),
      ...(actData.steps || []).map((step: string, idx: number) => new Paragraph({
        text: `  ${idx + 1}. ${step}`,
        spacing: { after: 60 }
      })),
      ...(actData.teacherNotes ? [
        new Paragraph({
          children: [
            new TextRun({ text: "Teacher Notes / Facilitation Tips: ", bold: true, italics: true }),
            new TextRun({ text: actData.teacherNotes, italics: true })
          ],
          spacing: { before: 100, after: 100 }
        })
      ] : [])
    ];
  };

  const doc = new Document({
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                text: "AI BILINGUAL MATH PLANNERS 5512",
                alignment: AlignmentType.RIGHT,
                spacing: { after: 200 }
              })
            ]
          })
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                text: "Complies with MOET Dispatch 5512 (Công văn 5512)",
                alignment: AlignmentType.CENTER
              })
            ]
          })
        },
        children: [
          new Paragraph({
            text: `KẾ HOẠCH BÀI DẠY (LESSON PLAN)`,
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 }
          }),
          new Paragraph({
            text: `BILINGUAL MATHEMATICS - ĐẤP ÁN SONG NGỮ`,
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 }
          }),

          // Info Panel
          new Paragraph({
            children: [
              new TextRun({ text: "Subject: ", bold: true }), 
              new TextRun({ text: `${plan.subject}    |    ` }),
              new TextRun({ text: "Grade: ", bold: true }), 
              new TextRun({ text: `${plan.grade}    |    ` }),
              new TextRun({ text: "Duration: ", bold: true }), 
              new TextRun({ text: plan.duration })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Lesson Title: ", bold: true }), 
              new TextRun({ text: `${plan.lessonTitle}    |    ` }),
              new TextRun({ text: "English Level: ", bold: true }), 
              new TextRun({ text: plan.englishLevel })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 }
          }),

          new Paragraph({
            text: "I. LESSON METADATA & INFORMATION",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Topic/Chapter: ", bold: true }),
              new TextRun({ text: plan.topic })
            ],
            spacing: { after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Key Math Concepts: ", bold: true }),
              new TextRun({ text: plan.keyConcepts.join(", ") })
            ],
            spacing: { after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Core Practice Problems: ", bold: true }),
              new TextRun({ text: plan.coreMathExercises.join(", ") })
            ],
            spacing: { after: 240 }
          }),

          new Paragraph({
            text: "II. VOCABULARY PREPARATION",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
          }),
          new Paragraph({
            text: "Below is the bilingual vocabulary preparation catalog. This acts as the pre-session material and pronunciation baseline.",
            spacing: { after: 120 }
          }),
          vocabTable,

          new Paragraph({
            text: "III. LEARNING OBJECTIVES",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
          }),
          new Paragraph({
            text: "3.1 Mathematics Targets (Mục tiêu Kiến thức Toán học)",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 120, after: 60 }
          }),
          ...plan.mathObjectives.map(obj => new Paragraph({
            text: `• ${obj}`,
            spacing: { after: 60 }
          })),

          new Paragraph({
            text: "3.2 Bilingual/English Targets (Mục tiêu Phát triển Năng lực Tiếng Anh)",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 120, after: 60 }
          }),
          ...plan.englishObjectives.map(obj => new Paragraph({
            text: `• ${obj}`,
            spacing: { after: 60 }
          })),

          new Paragraph({
            text: "IV. TEACHING AIDS & EQUIPMENT",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
          }),
          ...plan.teachingAids.map(aid => new Paragraph({
            text: `• ${aid}`,
            spacing: { after: 60 }
          })),

          new Paragraph({
            text: "V. TEACHING PROCEDURES",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
          }),
          ...createActivityDocNodes("warmUp", plan.procedures.warmUp),
          ...createActivityDocNodes("vocabularyIntroduction", plan.procedures.vocabularyIntroduction),
          ...createActivityDocNodes("knowledgeFormation", plan.procedures.knowledgeFormation),
          ...createActivityDocNodes("guidedPractice", plan.procedures.guidedPractice),
          ...createActivityDocNodes("independentPractice", plan.procedures.independentPractice),
          ...createActivityDocNodes("application", plan.procedures.application),
          ...createActivityDocNodes("reflection", plan.procedures.reflection),

          new Paragraph({
            text: "VI. ASSESSMENT METRICS",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
          }),
          ...plan.assessment.map(a => new Paragraph({
            text: `• ${a}`,
            spacing: { after: 60 }
          })),

          new Paragraph({
            text: "VII. TARGETED BILINGUAL HOMEWORK",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
          }),
          ...plan.homework.map(h => new Paragraph({
            text: `• ${h}`,
            spacing: { after: 60 }
          }))
        ]
      }
    ]
  });

  return await Packer.toBlob(doc);
}
