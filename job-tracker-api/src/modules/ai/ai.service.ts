import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';

@Injectable()
export class AiService {
  private client: Groq;

  constructor(private config: ConfigService) {
    this.client = new Groq({ apiKey: this.config.get<string>('GROQ_API_KEY') });
  }

  async extractJobSkills(description: string): Promise<{ skills: string[]; seniority: string }> {
    const completion = await this.client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Extract skills and seniority level from this job description. Return ONLY valid JSON with format: {"skills": ["skill1", "skill2"], "seniority": "junior|mid|senior"}

Job Description:
${description}`,
        },
      ],
    });

    const text = completion.choices[0].message.content ?? '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return JSON.parse(jsonMatch ? jsonMatch[0] : text);
  }

  async extractResumeSkills(content: string): Promise<string[]> {
    const completion = await this.client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Extract technical skills from this resume. Return ONLY valid JSON array: ["skill1", "skill2", ...]

Resume:
${content}`,
        },
      ],
    });

    const text = completion.choices[0].message.content ?? '';
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    return JSON.parse(jsonMatch ? jsonMatch[0] : text);
  }

  calculateMatchScore(resumeSkills: string[], jobSkills: string[]): number {
    if (jobSkills.length === 0) return 0;
    const normalizedResume = resumeSkills.map((s) => s.toLowerCase());
    const matched = jobSkills.filter((skill) => normalizedResume.includes(skill.toLowerCase()));
    return Math.round((matched.length / jobSkills.length) * 100);
  }
}
