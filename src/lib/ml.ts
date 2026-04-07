// Simple Naive Bayes Classifier implementation for browser compatibility
class SimpleBayesClassifier {
  private words: Set<string> = new Set();
  private categories: Set<string> = new Set();
  private docCount: Record<string, number> = {};
  private wordCount: Record<string, Record<string, number>> = {};
  private totalDocs = 0;

  private tokenize(text: string): string[] {
    return text.toLowerCase().replace(/[^\w\s]/g, "").split(/\s+/).filter(w => w.length > 2);
  }

  addDocument(text: string, category: string) {
    const tokens = this.tokenize(text);
    this.categories.add(category);
    this.docCount[category] = (this.docCount[category] || 0) + 1;
    this.totalDocs++;

    if (!this.wordCount[category]) this.wordCount[category] = {};

    tokens.forEach(token => {
      this.words.add(token);
      this.wordCount[category][token] = (this.wordCount[category][token] || 0) + 1;
    });
  }

  train() {
    // Already handled during addDocument for this simple version
  }

  classify(text: string): string | null {
    const tokens = this.tokenize(text);
    if (tokens.length === 0) return null;

    let bestCategory: string | null = null;
    let maxScore = -Infinity;

    this.categories.forEach(category => {
      // P(category)
      let score = Math.log(this.docCount[category] / this.totalDocs);

      // P(word|category)
      const totalWordsInCategory = Object.values(this.wordCount[category]).reduce((a, b) => a + b, 0);
      
      tokens.forEach(token => {
        const count = this.wordCount[category][token] || 0;
        // Laplace smoothing
        score += Math.log((count + 1) / (totalWordsInCategory + this.words.size));
      });

      if (score > maxScore) {
        maxScore = score;
        bestCategory = category;
      }
    });

    return bestCategory;
  }
}

const classifier = new SimpleBayesClassifier();

// Training dataset
const trainingData = [
  // Reproductive Health
  { text: "irregular periods and heavy bleeding", category: "Reproductive Health" },
  { text: "severe cramps during menstruation", category: "Reproductive Health" },
  { text: "delayed cycle for two months", category: "Reproductive Health" },
  { text: "painful periods with backache", category: "Reproductive Health" },
  { text: "abnormal vaginal discharge", category: "Reproductive Health" },
  { text: "pcos symptoms and hormonal imbalance", category: "Reproductive Health" },

  // General Health
  { text: "feeling very tired and weak lately", category: "General Health" },
  { text: "persistent headache and lightheadedness", category: "General Health" },
  { text: "nausea and loss of appetite", category: "General Health" },
  { text: "mild joint pain and muscle soreness", category: "General Health" },
  { text: "occasional dizziness when standing up", category: "General Health" },
  { text: "stomach ache and bloating after meals", category: "General Health" },

  // Urgent Care
  { text: "high fever and intense abdominal pain", category: "Urgent Care" },
  { text: "sudden swelling in legs and face", category: "Urgent Care" },
  { text: "unexplained weight loss and constant thirst", category: "Urgent Care" },
  { text: "sharp pain in chest when breathing", category: "Urgent Care" },
  { text: "severe allergic reaction or skin rash", category: "Urgent Care" },
  { text: "difficulty breathing and fainting", category: "Urgent Care" },

  // Wellness
  { text: "how can I stay healthy during summer", category: "Wellness" },
  { text: "best diet for iron deficiency", category: "Wellness" },
  { text: "exercises for better posture", category: "Wellness" },
  { text: "how to improve sleep quality", category: "Wellness" },
  { text: "general health checkup tips", category: "Wellness" },
  { text: "mental health and stress management", category: "Wellness" },
];

// Train the classifier
trainingData.forEach((item) => {
  classifier.addDocument(item.text, item.category);
});

classifier.train();

export const predictSymptomCategory = (description: string) => {
  if (!description || description.trim().length < 5) return null;
  return classifier.classify(description);
};

export const getRiskFromCategory = (category: string | null) => {
  switch (category) {
    case "Urgent Care":
      return "High";
    case "Reproductive Health":
      return "Medium";
    case "General Health":
      return "Low";
    case "Wellness":
      return "Low";
    default:
      return "Low";
  }
};
