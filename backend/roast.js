import{GoogleGenAI} from "@google/genai";
import dotenv from 'dotenv';
import {buildPrompt} from "./promptBuilder.js";
dotenv.config();


const ai = new GoogleGenAI({});

async function roast(githubData){
   



const prompt = buildPrompt(githubData);

    const interaction = await ai.interactions.create({
    model:"gemini-3.6-flash",
    input:prompt
    });
    

    const response = interaction.output_text;

    return response;
    
}

export {roast}