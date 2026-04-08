


import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const model = genAI.getGenerativeModel({ model: "gemini-pro" });

const prompt = process.argv.slice(2).join(" ");

const result = await model.generateContent(prompt);
const response = await result.response;

console.log(response.text());
