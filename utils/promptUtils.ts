import promptsData from '../prompts/avatar-prompts.json';

export interface PromptCategory {
  [key: string]: string[];
}

export interface DreamBoothModifiers {
  clothing: string[];
  poses: string[];
  backgrounds: string[];
  lighting: string[];
  quality_modifiers: string[];
}

export interface GenerationParameters {
  width: number;
  height: number;
  num_inference_steps: number;
  guidance_scale: number;
  seed: string | number;
}

export class PromptManager {
  private static instance: PromptManager;
  private prompts: any;

  private constructor() {
    this.prompts = promptsData;
  }

  public static getInstance(): PromptManager {
    if (!PromptManager.instance) {
      PromptManager.instance = new PromptManager();
    }
    return PromptManager.instance;
  }

  /**
   * Get all available prompt categories
   */
  public getCategories(): string[] {
    return Object.keys(this.prompts.avatar_prompts);
  }

  /**
   * Get all styles within a category
   */
  public getStyles(category: string): string[] {
    return Object.keys(this.prompts.avatar_prompts[category] || {});
  }

  /**
   * Get random prompt from a specific style
   */
  public getRandomPrompt(category: string, style: string): string {
    const prompts = this.prompts.avatar_prompts[category]?.[style];
    if (!prompts || prompts.length === 0) {
      return '';
    }
    return prompts[Math.floor(Math.random() * prompts.length)];
  }

  /**
   * Get all prompts from a specific style
   */
  public getPrompts(category: string, style: string): string[] {
    return this.prompts.avatar_prompts[category]?.[style] || [];
  }

  /**
   * Build DreamBooth prompt with modifiers
   */
  public buildDreamBoothPrompt(
    basePrompt: string = 'photo of [USER]',
    clothing?: string,
    pose?: string,
    background?: string,
    lighting?: string,
    quality?: string
  ): string {
    let prompt = basePrompt;
    
    if (clothing) prompt += `, ${clothing}`;
    if (pose) prompt += `, ${pose}`;
    if (background) prompt += `, ${background}`;
    if (lighting) prompt += `, ${lighting}`;
    if (quality) prompt += `, ${quality}`;
    
    return prompt;
  }

  /**
   * Get random DreamBooth modifiers
   */
  public getRandomDreamBoothModifiers(): {
    clothing: string;
    pose: string;
    background: string;
    lighting: string;
    quality: string;
  } {
    const modifiers = this.prompts.dreambooth_prompts.style_modifiers;
    
    return {
      clothing: this.getRandomFromArray(modifiers.clothing),
      pose: this.getRandomFromArray(modifiers.poses),
      background: this.getRandomFromArray(modifiers.backgrounds),
      lighting: this.getRandomFromArray(modifiers.lighting),
      quality: this.getRandomFromArray(modifiers.quality_modifiers)
    };
  }

  /**
   * Get complete DreamBooth example
   */
  public getRandomDreamBoothExample(): string {
    const examples = this.prompts.dreambooth_prompts.complete_examples;
    return this.getRandomFromArray(examples);
  }

  /**
   * Get negative prompts
   */
  public getNegativePrompts(): string[] {
    return this.prompts.negative_prompts;
  }

  /**
   * Get generation parameters
   */
  public getGenerationParameters(type: 'default' | 'high_quality' | 'fast' = 'default'): GenerationParameters {
    const params = this.prompts.generation_parameters[type];
    return {
      ...params,
      seed: params.seed === 'random' ? Math.floor(Math.random() * 1000000) : params.seed
    };
  }

  /**
   * Get all available clothing options for DreamBooth
   */
  public getDreamBoothClothingOptions(): string[] {
    return this.prompts.dreambooth_prompts.style_modifiers.clothing;
  }

  /**
   * Get all available pose options for DreamBooth
   */
  public getDreamBoothPoseOptions(): string[] {
    return this.prompts.dreambooth_prompts.style_modifiers.poses;
  }

  /**
   * Get all available background options for DreamBooth
   */
  public getDreamBoothBackgroundOptions(): string[] {
    return this.prompts.dreambooth_prompts.style_modifiers.backgrounds;
  }

  /**
   * Get all available lighting options for DreamBooth
   */
  public getDreamBoothLightingOptions(): string[] {
    return this.prompts.dreambooth_prompts.style_modifiers.lighting;
  }

  /**
   * Get all available quality modifiers for DreamBooth
   */
  public getDreamBoothQualityOptions(): string[] {
    return this.prompts.dreambooth_prompts.style_modifiers.quality_modifiers;
  }

  /**
   * Search prompts by keyword
   */
  public searchPrompts(keyword: string): Array<{category: string, style: string, prompt: string}> {
    const results: Array<{category: string, style: string, prompt: string}> = [];
    
    Object.entries(this.prompts.avatar_prompts).forEach(([category, styles]) => {
      Object.entries(styles as any).forEach(([style, prompts]) => {
        (prompts as string[]).forEach(prompt => {
          if (prompt.toLowerCase().includes(keyword.toLowerCase())) {
            results.push({ category, style, prompt });
          }
        });
      });
    });
    
    return results;
  }

  /**
   * Get prompt suggestions based on user input
   */
  public getPromptSuggestions(userInput: string): string[] {
    const suggestions: string[] = [];
    
    // Search in regular prompts
    const searchResults = this.searchPrompts(userInput);
    searchResults.slice(0, 5).forEach(result => {
      suggestions.push(result.prompt);
    });
    
    // Search in DreamBooth modifiers
    const modifiers = this.prompts.dreambooth_prompts.style_modifiers;
    Object.values(modifiers).flat().forEach(modifier => {
      if (modifier.toLowerCase().includes(userInput.toLowerCase())) {
        suggestions.push(modifier);
      }
    });
    
    return [...new Set(suggestions)].slice(0, 10);
  }

  private getRandomFromArray<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }
}

// Export singleton instance
export const promptManager = PromptManager.getInstance();

// Convenience functions
export const getRandomPrompt = (category: string, style: string): string => {
  return promptManager.getRandomPrompt(category, style);
};

export const buildDreamBoothPrompt = (
  basePrompt?: string,
  clothing?: string,
  pose?: string,
  background?: string,
  lighting?: string,
  quality?: string
): string => {
  return promptManager.buildDreamBoothPrompt(basePrompt, clothing, pose, background, lighting, quality);
};

export const getGenerationParams = (type: 'default' | 'high_quality' | 'fast' = 'default'): GenerationParameters => {
  return promptManager.getGenerationParameters(type);
};

export const getNegativePrompts = (): string[] => {
  return promptManager.getNegativePrompts();
};






