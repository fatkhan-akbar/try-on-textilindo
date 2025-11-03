export interface FashionStyle {
  name: string;
  description: string;
  keywords: string[];
  examples: string[];
}

export interface FashionCategory {
  name: string;
  styles: FashionStyle[];
}

export interface DesignParameters {
  width: number;
  height: number;
  num_inference_steps: number;
  guidance_scale: number;
  seed?: number;
}

export class FashionDesignManager {
  private static instance: FashionDesignManager;

  // Fashion styles database
  private fashionStyles: FashionCategory[] = [
    {
      name: "Casual Wear",
      styles: [
        {
          name: "Streetwear",
          description: "Urban, trendy, comfortable street fashion",
          keywords: ["streetwear", "urban", "trendy", "comfortable", "casual"],
          examples: [
            "oversized hoodie with baggy jeans",
            "graphic t-shirt with cargo pants",
            "sneakers with street style outfit"
          ]
        },
        {
          name: "Athleisure",
          description: "Sporty, comfortable, everyday active wear",
          keywords: ["athleisure", "sporty", "comfortable", "active", "casual"],
          examples: [
            "leggings with oversized sweater",
            "sports bra with high-waist shorts",
            "track pants with crop top"
          ]
        },
        {
          name: "Minimalist",
          description: "Simple, clean, understated elegance",
          keywords: ["minimalist", "simple", "clean", "elegant", "basic"],
          examples: [
            "white t-shirt with black pants",
            "neutral colored dress",
            "simple blazer with jeans"
          ]
        }
      ]
    },
    {
      name: "Formal Wear",
      styles: [
        {
          name: "Business Professional",
          description: "Corporate, sophisticated, office appropriate",
          keywords: ["business", "professional", "corporate", "sophisticated", "formal"],
          examples: [
            "tailored suit with white shirt",
            "pencil skirt with blouse",
            "dress pants with button-up shirt"
          ]
        },
        {
          name: "Evening Formal",
          description: "Elegant, sophisticated, special occasion",
          keywords: ["evening", "formal", "elegant", "sophisticated", "luxury"],
          examples: [
            "evening gown with jewelry",
            "cocktail dress with heels",
            "tuxedo with bow tie"
          ]
        },
        {
          name: "Wedding",
          description: "Romantic, elegant, celebration wear",
          keywords: ["wedding", "romantic", "elegant", "celebration", "special"],
          examples: [
            "wedding dress with veil",
            "bridesmaid dress",
            "groom's suit"
          ]
        }
      ]
    },
    {
      name: "Fashion Forward",
      styles: [
        {
          name: "Avant-garde",
          description: "Experimental, artistic, boundary-pushing",
          keywords: ["avant-garde", "experimental", "artistic", "creative", "unique"],
          examples: [
            "asymmetric dress with unusual cuts",
            "deconstructed clothing",
            "mixed media fashion pieces"
          ]
        },
        {
          name: "Vintage",
          description: "Retro, nostalgic, classic styles",
          keywords: ["vintage", "retro", "nostalgic", "classic", "timeless"],
          examples: [
            "1950s style dress",
            "1970s bell bottom jeans",
            "1980s power suit"
          ]
        },
        {
          name: "Bohemian",
          description: "Free-spirited, artistic, natural elements",
          keywords: ["bohemian", "free-spirited", "artistic", "natural", "eclectic"],
          examples: [
            "flowing maxi dress with embroidery",
            "layered jewelry with natural fabrics",
            "ethnic print clothing"
          ]
        }
      ]
    },
    {
      name: "Seasonal",
      styles: [
        {
          name: "Summer",
          description: "Light, breathable, warm weather appropriate",
          keywords: ["summer", "light", "breathable", "warm", "bright"],
          examples: [
            "sundress with sandals",
            "linen shirt with shorts",
            "swimwear with cover-up"
          ]
        },
        {
          name: "Winter",
          description: "Warm, cozy, cold weather appropriate",
          keywords: ["winter", "warm", "cozy", "cold", "layered"],
          examples: [
            "wool coat with scarf",
            "sweater with thermal layers",
            "boots with warm socks"
          ]
        }
      ]
    }
  ];

  private constructor() {}

  public static getInstance(): FashionDesignManager {
    if (!FashionDesignManager.instance) {
      FashionDesignManager.instance = new FashionDesignManager();
    }
    return FashionDesignManager.instance;
  }

  /**
   * Get all available fashion categories
   */
  public getCategories(): string[] {
    return this.fashionStyles.map(category => category.name);
  }

  /**
   * Get all styles within a category
   */
  public getStyles(categoryName: string): string[] {
    const category = this.fashionStyles.find(cat => cat.name === categoryName);
    return category ? category.styles.map(style => style.name) : [];
  }

  /**
   * Get style details
   */
  public getStyleDetails(categoryName: string, styleName: string): FashionStyle | null {
    const category = this.fashionStyles.find(cat => cat.name === categoryName);
    if (!category) return null;
    
    const style = category.styles.find(s => s.name === styleName);
    return style || null;
  }

  /**
   * Get random style from a category
   */
  public getRandomStyle(categoryName: string): FashionStyle | null {
    const category = this.fashionStyles.find(cat => cat.name === categoryName);
    if (!category || category.styles.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * category.styles.length);
    return category.styles[randomIndex];
  }

  /**
   * Get random example from a style
   */
  public getRandomExample(categoryName: string, styleName: string): string {
    const style = this.getStyleDetails(categoryName, styleName);
    if (!style || style.examples.length === 0) return '';
    
    const randomIndex = Math.floor(Math.random() * style.examples.length);
    return style.examples[randomIndex];
  }

  /**
   * Build fashion design prompt
   */
  public buildDesignPrompt(
    baseDescription: string,
    category?: string,
    style?: string,
    additionalDetails?: string
  ): string {
    let prompt = baseDescription;
    
    if (category) {
      prompt += `, ${category.toLowerCase()} category`;
    }
    
    if (style) {
      prompt += `, ${style.toLowerCase()} style`;
    }
    
    if (additionalDetails) {
      prompt += `, ${additionalDetails}`;
    }
    
    // Add quality modifiers
    prompt += ', high quality, detailed, professional fashion design, clean background, centered composition, fashion photography';
    
    return prompt;
  }

  /**
   * Get prompt suggestions based on input
   */
  public getPromptSuggestions(userInput: string): string[] {
    const suggestions: string[] = [];
    const inputLower = userInput.toLowerCase();
    
    // Search through all styles and examples
    this.fashionStyles.forEach(category => {
      category.styles.forEach(style => {
        // Check if input matches style keywords
        if (style.keywords.some(keyword => inputLower.includes(keyword))) {
          suggestions.push(...style.examples);
        }
        
        // Check if input matches style name
        if (inputLower.includes(style.name.toLowerCase())) {
          suggestions.push(...style.examples);
        }
      });
    });
    
    // Remove duplicates and limit results
    return [...new Set(suggestions)].slice(0, 5);
  }

  /**
   * Get default generation parameters
   */
  public getDefaultParameters(): DesignParameters {
    return {
      width: 512,
      height: 512,
      num_inference_steps: 50,
      guidance_scale: 7.5
    };
  }

  /**
   * Get high quality parameters
   */
  public getHighQualityParameters(): DesignParameters {
    return {
      width: 768,
      height: 768,
      num_inference_steps: 75,
      guidance_scale: 8.0
    };
  }

  /**
   * Get fast generation parameters
   */
  public getFastParameters(): DesignParameters {
    return {
      width: 512,
      height: 512,
      num_inference_steps: 30,
      guidance_scale: 7.0
    };
  }

  /**
   * Validate prompt for fashion design
   */
  public validatePrompt(prompt: string): { isValid: boolean; suggestions?: string[] } {
    if (!prompt || prompt.trim().length < 10) {
      return { 
        isValid: false, 
        suggestions: ['Deskripsi terlalu pendek. Tambahkan detail tentang pakaian yang diinginkan.']
      };
    }
    
    // Check if prompt contains fashion-related keywords
    const fashionKeywords = ['pakaian', 'baju', 'dress', 'shirt', 'pants', 'skirt', 'outfit', 'style', 'fashion'];
    const hasFashionKeywords = fashionKeywords.some(keyword => prompt.toLowerCase().includes(keyword));
    
    if (!hasFashionKeywords) {
      return { 
        isValid: false, 
        suggestions: ['Tambahkan kata kunci fashion seperti "pakaian", "baju", "dress", atau "outfit"']
      };
    }
    
    return { isValid: true };
  }
}



