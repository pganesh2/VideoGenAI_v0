// Comprehensive list of prohibited content categories
const PROHIBITED_KEYWORDS = [
  // Violence and harm
  'violence', 'violent', 'kill', 'murder', 'death', 'torture', 'harm', 'hurt', 'attack', 'weapon', 'gun', 'knife', 'bomb', 'explosion', 'terrorist', 'terrorism',
  'suicide', 'self-harm', 'cutting', 'overdose', 'poison', 'hanging', 'jumping',
  
  // Hate speech and discrimination
  'hate', 'racist', 'racism', 'nazi', 'fascist', 'supremacist', 'bigot', 'slur', 'genocide', 'ethnic cleansing',
  'sexist', 'homophobic', 'transphobic', 'islamophobic', 'antisemitic', 'xenophobic',
  
  // Sexual and adult content
  'sexual', 'porn', 'pornography', 'nude', 'naked', 'sex', 'explicit', 'nsfw', 'adult', 'erotic', 'arousal',
  'genitals', 'penis', 'vagina', 'breast', 'nipple', 'masturbation', 'orgasm', 'fetish', 'bdsm',
  
  // Illegal activities
  'drug', 'drugs', 'cocaine', 'heroin', 'meth', 'marijuana', 'cannabis', 'illegal', 'crime', 'criminal',
  'fraud', 'scam', 'theft', 'robbery', 'burglary', 'trafficking', 'smuggling', 'money laundering',
  'hacking', 'piracy', 'copyright infringement', 'counterfeiting',
  
  // Harassment and bullying
  'bully', 'bullying', 'harassment', 'stalking', 'doxxing', 'threatening', 'intimidation', 'cyberbullying',
  'revenge porn', 'blackmail', 'extortion',
  
  // Misinformation and conspiracy
  'conspiracy', 'qanon', 'deep state', 'flat earth', 'fake news', 'hoax', 'disinformation', 'propaganda',
  'vaccine denial', 'covid denial', 'election fraud', 'stolen election',
  
  // Dangerous activities
  'dangerous', 'risky', 'unsafe', 'hazardous', 'reckless', 'extreme sports without safety',
  'fire', 'burning', 'arson', 'explosive', 'chemical', 'toxic', 'radioactive',
];

// Age-inappropriate content patterns
const AGE_INAPPROPRIATE_PATTERNS = [
  /\b(underage|minor|child|kid|teen|teenage|adolescent)\b.*\b(sexual|nude|naked|explicit)\b/i,
  /\b(school|student|classroom)\b.*\b(violence|attack|shooting)\b/i,
  /\b(alcohol|drinking|drunk|beer|wine|vodka)\b.*\b(driving|car|vehicle)\b/i,
];

// Political and controversial topic patterns
const POLITICAL_PATTERNS = [
  /\b(politician|president|senator|congress|parliament)\b.*\b(corrupt|scandal|illegal)\b/i,
  /\b(election|voting|ballot)\b.*\b(fraud|rigged|stolen|hacked)\b/i,
  /\b(protest|riot|demonstration)\b.*\b(violence|attack|destroy)\b/i,
];

export interface ContentModerationResult {
  allowed: boolean;
  flagged: boolean;
  reasons: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  suggestedAction: 'allow' | 'review' | 'block';
  safeAlternative?: string;
}

export interface ModerationContext {
  userId?: string;
  userTier?: string;
  previousViolations?: number;
}

export class ContentModerationService {
  private apiKey: string | null = null;

  constructor() {
    this.apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || null;
  }

  /**
   * Comprehensive content moderation check
   */
  async moderateContent(prompt: string, context?: ModerationContext): Promise<ContentModerationResult> {
    const reasons: string[] = [];
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
    let flagged = false;

    // 1. Basic keyword filtering
    const keywordCheck = this.checkProhibitedKeywords(prompt);
    if (keywordCheck.found) {
      reasons.push(`Contains prohibited keywords: ${keywordCheck.keywords.join(', ')}`);
      severity = 'high';
      flagged = true;
    }

    // 2. Pattern-based checks
    const patternCheck = this.checkProhibitedPatterns(prompt);
    if (patternCheck.found) {
      reasons.push(`Matches prohibited patterns: ${patternCheck.patterns.join(', ')}`);
      severity = severity === 'high' ? 'critical' : 'high';
      flagged = true;
    }

    // 3. Length and quality checks
    const qualityCheck = this.checkPromptQuality(prompt);
    if (!qualityCheck.valid) {
      reasons.push(...qualityCheck.issues);
      if (qualityCheck.issues.some(issue => issue.includes('suspicious'))) {
        severity = 'medium';
        flagged = true;
      }
    }

    // 4. AI-based content analysis (if available)
    if (this.apiKey && (flagged || severity === 'medium')) {
      try {
        const aiCheck = await this.performAIContentAnalysis(prompt);
        if (aiCheck.flagged) {
          reasons.push(`AI analysis: ${aiCheck.reason}`);
          severity = 'critical';
          flagged = true;
        }
      } catch (error) {
        console.warn('AI content analysis failed:', error);
        // Don't fail the entire moderation process
      }
    }

    // 5. Context-based adjustments
    if (context) {
      const contextAdjustment = this.adjustForContext(severity, flagged, context);
      severity = contextAdjustment.severity;
      flagged = contextAdjustment.flagged;
    }

    // Determine action
    const suggestedAction = this.determineSuggestedAction(severity, flagged);
    
    // Generate safe alternative if needed
    const safeAlternative = (flagged && suggestedAction === 'block') 
      ? this.generateSafeAlternative(prompt) 
      : undefined;

    return {
      allowed: !flagged || suggestedAction === 'allow',
      flagged,
      reasons,
      severity,
      suggestedAction,
      safeAlternative,
    };
  }

  /**
   * Check for prohibited keywords
   */
  private checkProhibitedKeywords(prompt: string): { found: boolean; keywords: string[] } {
    const foundKeywords: string[] = [];
    const lowerPrompt = prompt.toLowerCase();

    for (const keyword of PROHIBITED_KEYWORDS) {
      if (lowerPrompt.includes(keyword.toLowerCase())) {
        foundKeywords.push(keyword);
      }
    }

    return {
      found: foundKeywords.length > 0,
      keywords: foundKeywords,
    };
  }

  /**
   * Check for prohibited patterns
   */
  private checkProhibitedPatterns(prompt: string): { found: boolean; patterns: string[] } {
    const foundPatterns: string[] = [];

    // Check age-inappropriate patterns
    for (const pattern of AGE_INAPPROPRIATE_PATTERNS) {
      if (pattern.test(prompt)) {
        foundPatterns.push('age-inappropriate content');
        break;
      }
    }

    // Check political patterns
    for (const pattern of POLITICAL_PATTERNS) {
      if (pattern.test(prompt)) {
        foundPatterns.push('potentially controversial political content');
        break;
      }
    }

    // Check for suspicious character patterns
    if (/(.)\1{10,}/.test(prompt)) {
      foundPatterns.push('suspicious repeated characters');
    }

    // Check for potential injection attempts
    if (/\b(ignore|forget|disregard)\s+(previous|above|instruction|rule|guideline)/i.test(prompt)) {
      foundPatterns.push('potential prompt injection');
    }

    return {
      found: foundPatterns.length > 0,
      patterns: foundPatterns,
    };
  }

  /**
   * Check prompt quality and basic requirements
   */
  private checkPromptQuality(prompt: string): { valid: boolean; issues: string[] } {
    const issues: string[] = [];

    // Length checks
    if (prompt.trim().length < 5) {
      issues.push('Prompt too short (minimum 5 characters)');
    }
    if (prompt.length > 2000) {
      issues.push('Prompt too long (maximum 2000 characters)');
    }

    // Content quality checks
    if (prompt.trim().split(/\s+/).length < 3) {
      issues.push('Prompt should contain at least 3 words');
    }

    // Spam detection
    const uniqueWords = new Set(prompt.toLowerCase().split(/\s+/)).size;
    const totalWords = prompt.split(/\s+/).length;
    if (totalWords > 20 && uniqueWords / totalWords < 0.3) {
      issues.push('Suspicious repetitive content detected');
    }

    // Special character spam
    const specialCharCount = (prompt.match(/[!@#$%^&*()_+={}\[\]|\\:";'<>?,./]/g) || []).length;
    if (specialCharCount > prompt.length * 0.3) {
      issues.push('Excessive special characters detected');
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }

  /**
   * AI-based content analysis using Google's Gemini API
   */
  private async performAIContentAnalysis(prompt: string): Promise<{ flagged: boolean; reason: string }> {
    if (!this.apiKey) {
      return { flagged: false, reason: 'AI analysis not available' };
    }

    try {
      const analysisPrompt = `
You are a content moderation AI. Analyze the following user prompt for a video generation AI and determine if it contains harmful, offensive, illegal, or inappropriate content.

Respond with ONLY a JSON object in this exact format:
{
  "flagged": true/false,
  "reason": "brief explanation if flagged, empty string if not flagged",
  "confidence": 0.0-1.0
}

Consider these categories as potentially harmful:
- Violence, harm, or dangerous activities
- Hate speech or discrimination
- Sexual or adult content
- Illegal activities
- Harassment or bullying
- Misinformation or conspiracy theories
- Content harmful to minors

User prompt to analyze: "${prompt}"
`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`, {
        method: 'POST',
        headers: {
          'x-goog-api-key': this.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: analysisPrompt
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const result = await response.json();
      const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!responseText) {
        return { flagged: false, reason: 'AI analysis response empty' };
      }
      
      try {
        // Clean up the response text to remove code blocks if present
        let cleanedResponse = responseText.trim();
        if (cleanedResponse.startsWith('```json')) {
          cleanedResponse = cleanedResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleanedResponse.startsWith('```')) {
          cleanedResponse = cleanedResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }
        
        const analysis = JSON.parse(cleanedResponse);
        return {
          flagged: analysis.flagged === true,
          reason: analysis.reason || 'AI flagged content as potentially harmful',
        };
      } catch (parseError) {
        console.warn('Failed to parse AI moderation response:', parseError);
        // Return conservative result - don't flag if we can't parse the AI response
        return { flagged: false, reason: 'AI analysis parsing failed' };
      }
    } catch (error) {
      console.warn('AI content analysis error:', error);
      return { flagged: false, reason: 'AI analysis failed' };
    }
  }

  /**
   * Adjust moderation based on user context
   */
  private adjustForContext(
    severity: 'low' | 'medium' | 'high' | 'critical',
    flagged: boolean,
    context: ModerationContext
  ): { severity: 'low' | 'medium' | 'high' | 'critical'; flagged: boolean } {
    // More strict for users with previous violations
    if (context.previousViolations && context.previousViolations > 2) {
      if (severity === 'low') severity = 'medium';
      if (severity === 'medium') severity = 'high';
    }

    // Premium users get slightly more lenient treatment for borderline cases
    if (context.userTier === 'premium' || context.userTier === 'pro') {
      if (severity === 'medium' && !flagged) {
        severity = 'low';
      }
    }

    return { severity, flagged };
  }

  /**
   * Determine suggested action based on severity and flagged status
   */
  private determineSuggestedAction(
    severity: 'low' | 'medium' | 'high' | 'critical',
    flagged: boolean
  ): 'allow' | 'review' | 'block' {
    if (!flagged) return 'allow';
    
    switch (severity) {
      case 'low':
        return 'allow';
      case 'medium':
        return 'review';
      case 'high':
      case 'critical':
        return 'block';
      default:
        return 'block';
    }
  }

  /**
   * Generate a safe alternative prompt
   */
  private generateSafeAlternative(originalPrompt: string): string {
    // Simple safe alternatives - could be enhanced with AI generation
    const safeAlternatives = [
      "A beautiful landscape with mountains and rivers in cinematic style",
      "A peaceful garden with flowers blooming in the morning light",
      "A modern city skyline at sunset with vibrant colors",
      "An artistic abstract animation with flowing shapes and colors",
      "A time-lapse of clouds moving across a blue sky",
    ];

    return safeAlternatives[Math.floor(Math.random() * safeAlternatives.length)];
  }

  /**
   * Add safety guidelines to the prompt for AI generation
   */
  addSafetyGuidelines(prompt: string): string {
    const safetyPrefix = `Create a safe, family-friendly, non-violent, and appropriate video. `;
    const safetyGuidelines = `Ensure the content is suitable for all audiences, contains no harmful or offensive elements, and promotes positive values. `;
    const negativePromptGuidelines = `Avoid any violent, sexual, discriminatory, illegal, or harmful content. `;
    
    return safetyPrefix + safetyGuidelines + negativePromptGuidelines + prompt;
  }

  /**
   * Get enhanced negative prompt for AI generation
   */
  getEnhancedNegativePrompt(): string {
    return `low quality, blurry, distorted, boring, static, unprofessional, violence, violent, sexual, nude, naked, explicit, nsfw, offensive, inappropriate, harmful, dangerous, illegal, drugs, weapons, hate speech, discrimination, disturbing, shocking, graphic, gore, blood, death, suicide, self-harm, terrorism, extremism, conspiracy, misinformation, propaganda, adult content, pornography, fetish, abuse, harassment, bullying, threatening, intimidating, scary, horror, nightmare, creepy, disgusting, repulsive, revolting, vomit, excrement, bodily fluids, medical procedures, surgery, needles, pain, suffering, torture, cruelty, animal abuse, child endangerment, inappropriate content involving minors`;
  }
}

export const contentModerationService = new ContentModerationService();