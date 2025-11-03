import { NextRequest, NextResponse } from 'next/server';
import { FashionDesignManager } from '../../../utils/fashionDesignUtils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const style = searchParams.get('style');
    const query = searchParams.get('q');

    const fashionManager = FashionDesignManager.getInstance();

    // Jika ada query search, return suggestions
    if (query) {
      const suggestions = fashionManager.getPromptSuggestions(query);
      return NextResponse.json({
        success: true,
        query: query,
        suggestions: suggestions
      });
    }

    // Jika ada category, return styles dalam category tersebut
    if (category) {
      const styles = fashionManager.getStyles(category);
      const styleDetails = style 
        ? fashionManager.getStyleDetails(category, style)
        : null;

      return NextResponse.json({
        success: true,
        category: category,
        styles: styles,
        selected_style: styleDetails
      });
    }

    // Jika tidak ada parameter, return semua categories
    const categories = fashionManager.getCategories();
    const categoriesWithStyles = categories.map(cat => ({
      name: cat,
      styles: fashionManager.getStyles(cat)
    }));

    return NextResponse.json({
      success: true,
      categories: categoriesWithStyles,
      total_categories: categories.length
    });

  } catch (error) {
    console.error('Error getting fashion suggestions:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Gagal mendapatkan fashion suggestions' 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, category, style } = body;

    const fashionManager = FashionDesignManager.getInstance();

    // Validate prompt
    const validation = fashionManager.validatePrompt(prompt);
    
    if (!validation.isValid) {
      return NextResponse.json({
        success: false,
        error: 'Prompt tidak valid',
        suggestions: validation.suggestions
      }, { status: 400 });
    }

    // Build design prompt
    const designPrompt = fashionManager.buildDesignPrompt(prompt, category, style);
    
    // Get random examples for inspiration
    let examples: string[] = [];
    if (category && style) {
      const styleDetails = fashionManager.getStyleDetails(category, style);
      if (styleDetails) {
        examples = styleDetails.examples;
      }
    } else if (category) {
      const randomStyle = fashionManager.getRandomStyle(category);
      if (randomStyle) {
        examples = randomStyle.examples;
      }
    }

    return NextResponse.json({
      success: true,
      original_prompt: prompt,
      enhanced_prompt: designPrompt,
      category: category,
      style: style,
      examples: examples,
      validation: validation
    });

  } catch (error) {
    console.error('Error processing fashion prompt:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Gagal memproses fashion prompt' 
      },
      { status: 500 }
    );
  }
}



