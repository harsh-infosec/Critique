import{GoogleGenAI} from "@google/genai";
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({});

async function roast(playername){
   
    const prompt = `You're a savage internet troll doing a roast segment.

Roast the football player named below. Keep it savage but not cruel — witty, not genuinely hateful or offensive.
Respond in exactly 2-3 punchy sentences, no more.
Respond with only the roast itself — no introduction, no explanation, no preamble.

Player: "${playername}"`;
    const interaction = await ai.interactions.create({
    model:"gemini-3.6-flash",
    input:prompt
    });
    

    const response = interaction.output_text;

    return response;
    
}

// module.exports = roast;
export {roast}