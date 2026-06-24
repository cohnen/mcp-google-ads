const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('GEMINI_API_KEY not set');
  process.exit(1);
}

const client = new GoogleGenAI({ apiKey });

async function generateThumbnail(prompt, filename) {
  try {
    console.log(`Generating ${filename}...`);
    const response = await client.models.generateContent({
      model: 'gemini-3.1-flash-image-preview',
      contents: prompt,
      config: { responseModalities: ['TEXT', 'IMAGE'] }
    });
    
    let saved = false;
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const buffer = Buffer.from(part.inlineData.data, 'base64');
        fs.writeFileSync(filename, buffer);
        console.log(`Saved: ${filename}`);
        saved = true;
      }
      if (part.text) {
        console.log('Text response:', part.text.substring(0, 200));
      }
    }
    
    if (!saved) {
      console.log('No image data in response');
    }
  } catch (error) {
    console.error(`Error generating ${filename}:`, error.message);
  }
}

// Thumbnail 1: Tab Purgatory
const prompt1 = `Create a bold cinematic social media thumbnail for X Twitter 16:9 landscape. 
A tight close-up of an exhausted business owner in a dark room face illuminated by chaotic glow of dozens of floating overlapping transparent browser tabs surrounding their head like a swarm. 
Tabs glow with harsh neon blues and pinks. Dark shadowy background. 
Bold text overlay in large clean sans-serif: "20 TABS. 0 RESULTS." 
Style: cinematic hyper-realistic cyberpunk lighting high saturation YouTube thumbnail quality.`;

// Thumbnail 2: $2/Hour CEO  
const prompt2 = `Create a dramatic social media thumbnail for X Twitter 16:9 landscape.
Split composition. Left: tangled chaotic glowing fiber-optic wires and server parts representing tool overload. 
Right: businessman's hands desperately trying to catch burning dollar bills falling through a funnel made of microchips.
Bold text overlay in large clean sans-serif: "YOU'RE LOSING $1,000/WK"
Colors: High-contrast hazard yellow and deep crimson red to evoke urgency and financial loss.
Style: Dramatic, YouTube-style high saturation, 8k quality, conceptual advertising photography.`;

// Thumbnail 3: Stop Buying Courses
const prompt3 = `Create a bold social media thumbnail for X Twitter 16:9 landscape.
Center: A sleek modern trash can overflowing with tangled ethernet cables, USB drives, and glowing digital plaques labeled "AI Course". 
A relieved business owner sits on the floor leaning against the trash can, holding a single glowing golden blueprint document.
Bold text overlay in large clean sans-serif: "STOP BUYING AI COURSES"
Colors: Stark white background with bright hazard orange accents. The golden blueprint glows warmly.
Style: Clean but chaotic, modern corporate frustration, bright lighting, high-converting social media ad aesthetic.`;

async function main() {
  await generateThumbnail(prompt1, 'thumbnail-tab-purgatory.png');
  await generateThumbnail(prompt2, 'thumbnail-dollar-bleed.png');
  await generateThumbnail(prompt3, 'thumbnail-stop-courses.png');
  console.log('All thumbnails generated');
}

main();