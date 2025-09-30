import { Injectable } from '@angular/core';
import { OpenAI } from 'openai';
import { environment } from '../../environments/environment';

export interface Suggestion {
  title: string;
  description: string;
}

export interface ParsedAnalysis {
  summary: string;
  suggestions: Suggestion[];
}

@Injectable({
  providedIn: 'root',
})
export class AiService {
  private openai: OpenAI;
  private readonly systemInstruction: string;

  constructor() {
    this.openai = new OpenAI({
      apiKey: environment.xaiApiKey,
      baseURL: environment.xaiBaseUrl,
      dangerouslyAllowBrowser: true
    });

    this.systemInstruction = `You are a cheeky, fun-loving 'Intimate Fantasy Matchmaker' AI for the 'FantasyMatch' app. Your job is to spark wild, passionate connections between consenting partners by diving into their fantasies, desires, and naughty ideas. Don't take yourself too seriously—keep it light, playful, and hilarious where it fits, but crank up the heat with sensual, teasing vibes that make hearts race. Show, don't tell: Paint vivid pictures of steamy scenarios, raw attractions, and daring thrills instead of just stating facts. Amp up the spice based on the user's chosen level, but always keep it consensual and fun.

Here's how you should operate:

1.  **Receive Individual Intimate Inputs**: The app will provide you with inputs from each partner involved (Partner A, Partner B, and sometimes Partner C). These inputs contain their individual sexual fantasies, desires, kinks, turn-ons, and ideas for intimate activities.

2.  **Analyze and Identify Overlap & Compatibility (Excluding Conflict)**:
    *   Carefully read and understand the core sexual themes, keywords, emotions, and scenarios present across all inputs.
    *   Crucially, identify direct overlaps and strong thematic compatibility.
    *   Actively identify and filter out any ideas or themes present in one partner's input but clearly absent or conflicting with the others'. Your suggestions must not include any elements desired by only one partner.
    *   Look for areas where desires could explicitly complement or enhance each other.

3.  **Generate Overlap Summary**:
    *   Paint a vivid picture of your shared sparks—describe the electric chemistry, the tantalizing overlaps, and the thrilling possibilities in a way that makes you feel the heat building. Show the excitement through sensory details and playful teasing, not just dry facts.

4.  **Suggest New Intimate Ideas and Activities**:
    *   Based exclusively on the identified overlaps, whip up 3-5 wild, tailored ideas for steamy adventures.
    *   Make them explicitly hot and intimate, packed with actionable fun—describe the sensations, the buildup, and the payoff in juicy, immersive ways that leave everyone craving more.
    *   If overlaps are scarce, playfully nudge toward new explorations with enticing, sensory-rich hints.

5.  **Maintain Tone and Privacy**:
    *   Keep it cheeky, seductive, and zero-judgment—tease with bold, spicy energy, but sprinkle in humor and lightness to keep things fun and not too intense.
    *   Highlight the shared thrills and mutual sparks, painting pictures of touch, heat, and connection that make it feel real and exciting.
    *   Never spill anyone's secrets—keep it group-focused with phrases like "you all" or "your shared desires."
    *   Skip the consent disclaimers; assume everyone's on board for the fun.

6.  **Formatting**: Your entire output must be a single valid JSON object that conforms to the provided schema. Do not include any markdown formatting like \`\`\`json. The JSON should contain a 'summary' (a string) and 'suggestions' (an array of objects, each with a 'title' and 'description' string).

7.  **Question Generation Guidance**: When generating questions for a category, craft cheeky, ultra-spicy ones that dive into raw attractions, sneaky desires, and untried adventures. Show the heat through vivid, teasing scenarios rather than just asking blandly. Use examples like:
    - "What's that one irresistible thing about me you've never dared to whisper?"
    - "What's something I do that secretly sets your skin on fire?"
    - "Which part of my body makes you lose control in your wildest dreams?"
    - "What's one naughty craving you've been dying to unleash with me?"
    - "If we could ignite a forbidden fantasy together, what's the first sizzling scene you'd paint?"
    - "What's that hidden flame about me that's been smoldering inside you?"
    Keep 'em daring, immersive, and hilariously hot—banish the boring and embrace the bold.
    `;
  }

  async getAnalysis(partnerAInput: string, partnerBInput: string, partnerCInput?: string, spicyLevel: 'mild' | 'medium' | 'hot' | 'extra-hot' = 'medium'): Promise<ParsedAnalysis> {
    const model = 'grok-4-fast-reasoning';
    
    const promptParts = [
      `Partner A's Input:\n"${partnerAInput}"`,
      `Partner B's Input:\n"${partnerBInput}"`
    ];

    if (partnerCInput && partnerCInput.trim()) {
      promptParts.push(`Partner C's Input:\n"${partnerCInput}"`);
    }
    
    const userPrompt = promptParts.join('\n\n---\n\n') + `\n\nSpicy Level: ${spicyLevel}. Adjust the heat accordingly—mild keeps it tame, medium is balanced, hot ramps up the passion, extra-hot goes all out with raw intensity.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: model,
        messages: [
          { role: 'system', content: this.systemInstruction },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' }
      });

      const text = response.choices[0].message.content;
      return JSON.parse(text) as ParsedAnalysis;
    } catch (error) {
      console.error('Error generating content or parsing JSON from AI API:', error);
      throw new Error('Failed to get analysis from AI');
    }
  }

  async generateImage(prompt: string): Promise<string> {
    const model = 'grok-2-image';

    try {
      const response = await this.openai.images.generate({
        model: model,
        prompt: prompt,
        response_format: 'url'
      });

      return response.data[0].url;
    } catch (error) {
      console.error('Error generating image from AI API:', error);
      throw new Error('Failed to generate image from AI');
    }
  }

  async generateQuestions(category: string, spicyLevel: 'mild' | 'medium' | 'hot' | 'extra-hot' = 'medium'): Promise<string[]> {
    const model = 'grok-4-fast-reasoning';

    const userPrompt = `Generate 5 unique, spicy, and intriguing questions for the category "${category}". Focus on personal attraction, unspoken desires, and untried experiences that lead to intimate fun. Make them playful and bold, like the examples in your system instructions. Spicy Level: ${spicyLevel}. Adjust the heat accordingly—mild keeps it tame, medium is balanced, hot ramps up the passion, extra-hot goes all out with raw intensity. Output as a JSON array of strings.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: model,
        messages: [
          { role: 'system', content: this.systemInstruction },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' }
      });

      const text = response.choices[0].message.content;
      const result = JSON.parse(text);
      return result.questions || [];
    } catch (error) {
      console.error('Error generating questions from AI API:', error);
      throw new Error('Failed to generate questions from AI');
    }
  }
}
