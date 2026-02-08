const fs = require('fs');
const path = require('path');

const GOOGLE_AI_API_KEY = process.env.GOOGLE_AI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function analyzeImage(imagePath) {
  if (!GOOGLE_AI_API_KEY) {
    return { error: 'API key de Google AI no configurada', mock: true, ...getMockAnalysis() };
  }

  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const ext = path.extname(imagePath).toLowerCase();
    const mimeMap = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const mimeType = mimeMap[ext] || 'image/jpeg';

    const prompt = `Eres un experto numismático y notafílico. Analiza esta imagen de una moneda o billete antiguo.

Responde EXCLUSIVAMENTE en formato JSON válido con esta estructura:
{
  "type": "coin" o "banknote",
  "country": "país de origen",
  "year_estimate": número o null,
  "year_range_start": número o null,
  "year_range_end": número o null,
  "estimated_age": "descripción de antigüedad aproximada",
  "denomination": "valor nominal si es visible",
  "material": "material (para monedas: oro, plata, bronce, etc.)",
  "rarity": "common", "uncommon", "rare", "very_rare" o "extremely_rare",
  "rarity_confidence": "confirmed" o "estimated",
  "condition_description": "descripción del estado de conservación",
  "summary": "resumen breve de qué es este objeto (2-3 oraciones)",
  "history": "historia detallada del objeto, incluyendo contexto de acuñación/emisión, propósito original, y relevancia histórica (3-5 párrafos)",
  "period": "periodo histórico de circulación",
  "historical_context": "contexto histórico relevante del país y época",
  "confidence_notes": "notas sobre qué datos son seguros y cuáles estimados"
}

Si no puedes determinar algún campo con certeza, indica null y explica en confidence_notes.
NO incluyas texto fuera del JSON.`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GOOGLE_AI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64Image } }
          ]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4096
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google AI API error:', errorText);
      return { error: 'Error al contactar Google AI', details: errorText };
    }

    const data = await response.json();
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textContent) {
      return { error: 'Respuesta vacía de Google AI' };
    }

    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = textContent.match(/```json\s*([\s\S]*?)\s*```/) || textContent.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : textContent;

    const analysis = JSON.parse(jsonStr);
    return { success: true, analysis };
  } catch (error) {
    console.error('Error analyzing image:', error);
    return { error: 'Error al analizar la imagen', details: error.message };
  }
}

async function generateHistory(itemData) {
  if (!GOOGLE_AI_API_KEY) {
    return { error: 'API key de Google AI no configurada', mock: true, history: getMockHistory(itemData) };
  }

  try {
    const prompt = `Eres un historiador experto en numismática y notafilia. Genera una investigación histórica detallada para el siguiente ítem de colección:

Tipo: ${itemData.type === 'coin' ? 'Moneda' : 'Billete'}
País: ${itemData.country || 'Desconocido'}
Año: ${itemData.year_exact || (itemData.year_range_start ? `${itemData.year_range_start}-${itemData.year_range_end}` : 'Desconocido')}
Denominación: ${itemData.denomination || 'Desconocida'}
Material: ${itemData.material || 'Desconocido'}

Responde EXCLUSIVAMENTE en formato JSON válido:
{
  "history": "Historia detallada del objeto (3-5 párrafos, rico en contexto)",
  "period": "Periodo exacto de circulación",
  "historical_context": "Contexto histórico del país y época",
  "rarity_assessment": "Evaluación de rareza con justificación",
  "interesting_facts": ["dato interesante 1", "dato interesante 2", "dato interesante 3"],
  "confidence_level": "high", "medium" o "low",
  "confidence_notes": "explicación de qué tan seguros son estos datos"
}`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GOOGLE_AI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 4096 }
      })
    });

    if (!response.ok) {
      return { error: 'Error al contactar Google AI' };
    }

    const data = await response.json();
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
    const jsonMatch = textContent.match(/```json\s*([\s\S]*?)\s*```/) || textContent.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : textContent;

    return { success: true, research: JSON.parse(jsonStr) };
  } catch (error) {
    return { error: 'Error al generar historia', details: error.message };
  }
}

function getMockAnalysis() {
  return {
    analysis: {
      type: 'coin',
      country: 'España',
      year_estimate: 1870,
      year_range_start: 1860,
      year_range_end: 1880,
      estimated_age: 'Aproximadamente 155 años',
      denomination: '5 pesetas',
      material: 'Plata',
      rarity: 'uncommon',
      rarity_confidence: 'estimated',
      condition_description: 'Estado de conservación moderado, con desgaste visible en los detalles finos',
      summary: 'Moneda española de 5 pesetas del periodo isabelino. Acuñada en plata, representa un periodo significativo de la historia monetaria española.',
      history: 'Esta moneda pertenece al sistema monetario de la peseta, establecido en España en 1868. Las monedas de 5 pesetas, conocidas popularmente como "duros", fueron una de las denominaciones más importantes del sistema. Durante el reinado de Isabel II y la posterior Primera República, estas monedas circularon ampliamente por toda España y sus colonias.',
      period: '1868-1899 (Era de la Peseta temprana)',
      historical_context: 'España atravesaba un periodo de grandes cambios políticos, desde el final del reinado de Isabel II hasta la Restauración borbónica.',
      confidence_notes: 'NOTA: Estos son datos de ejemplo (modo demo sin API key). Configure GOOGLE_AI_API_KEY para análisis real.'
    }
  };
}

function getMockHistory(itemData) {
  return {
    history: `Este ${itemData.type === 'coin' ? 'moneda' : 'billete'} de ${itemData.country || 'origen desconocido'} representa un fascinante fragmento de historia numismática. [Datos de ejemplo - configure GOOGLE_AI_API_KEY para investigación real]`,
    period: itemData.year_exact ? `Circa ${itemData.year_exact}` : 'Periodo no determinado',
    historical_context: 'Contexto histórico disponible con API key configurada.',
    confidence_level: 'low',
    confidence_notes: 'Datos de demostración. Configure GOOGLE_AI_API_KEY para investigación real con IA.'
  };
}

module.exports = { analyzeImage, generateHistory };
