
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import type { TestCase, RequirementSource, AnalysisData, ExpectedScenario, RequirementNode } from '../types';
import { GEMINI_TEXT_MODEL } from '../constants';

const getAI = () => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API Key is not configured.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 4): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      if ((error?.message?.includes('429') || error?.status === 429) && i < maxRetries - 1) {
        await delay(Math.pow(2, i) * 2000);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

const parseJsonFromText = <T,>(text: string | undefined): T => {
  if (!text) throw new Error("Empty AI response.");
  let jsonStr = text.trim();
  const match = jsonStr.match(/^```(?:json)?\s*\n?(.*?)\n?\s*```$/s);
  if (match) jsonStr = match[1].trim();
  try {
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed) && typeof parsed === 'object') {
      const keys = Object.keys(parsed);
      for (const key of keys) {
        if (Array.isArray(parsed[key])) return parsed[key] as T;
      }
    }
    return parsed as T;
  } catch (e) {
    console.error("JSON Parsing Error for:", jsonStr);
    throw new Error(`AI generated invalid JSON format.`);
  }
};

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    riskAreas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          area: { type: Type.STRING },
          level: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
          reasoning: { type: Type.STRING }
        },
        required: ['area', 'level', 'reasoning']
      }
    },
    smokeTestIds: { type: Type.ARRAY, items: { type: Type.STRING } },
    sanityTestIds: { type: Type.ARRAY, items: { type: Type.STRING } },
    coverageMetrics: {
      type: Type.OBJECT,
      properties: {
        functional: { type: Type.NUMBER },
        ui: { type: Type.NUMBER },
        edgeCases: { type: Type.NUMBER },
        security: { type: Type.NUMBER }
      },
      required: ['functional', 'ui', 'edgeCases', 'security']
    },
    uxPredictions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          feature: { type: Type.STRING },
          prediction: { type: Type.STRING },
          frictionScore: { type: Type.NUMBER },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['feature', 'prediction', 'frictionScore', 'suggestions']
      }
    },
    hallucinationMetrics: {
      type: Type.OBJECT,
      properties: {
        integrityScore: { type: Type.NUMBER },
        ghostRequirements: { type: Type.NUMBER },
        dataMirage: { type: Type.NUMBER },
        logicConsistency: { type: Type.NUMBER }
      },
      required: ['integrityScore', 'ghostRequirements', 'dataMirage', 'logicConsistency']
    }
  },
  required: ['summary', 'riskAreas', 'smokeTestIds', 'sanityTestIds', 'coverageMetrics', 'uxPredictions', 'hallucinationMetrics']
};

export const extractRequirementNodes = async (source: RequirementSource): Promise<RequirementNode[]> => {
  const ai = getAI();
  const sourceText = source.type === 'text' ? source.content : 'Requirement file content detected.';
  const prompt = `Decompose these requirements into a flat list of atomic "Requirement Nodes". 
  Format: JSON array of { id: string (use dot notation like 'Input.Email'), type: enum, description: string }.
  Types: Feature, Input, Action, Validation, Response, Error.
  Requirements: ${sourceText}`;

  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: GEMINI_TEXT_MODEL,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['Feature', 'Input', 'Action', 'Validation', 'Response', 'Error'] },
            description: { type: Type.STRING }
          },
          required: ['id', 'type', 'description']
        }
      }
    }
  }));
  const nodes = parseJsonFromText<RequirementNode[]>(response.text);
  return Array.isArray(nodes) ? nodes : [];
};

export const extractScenarios = async (source: RequirementSource): Promise<ExpectedScenario[]> => {
  const ai = getAI();
  const sourceText = source.type === 'text' ? source.content : 'File attachment provided.';
  const prompt = `Extract Expected Test Scenarios. JSON array only. 
  Each object MUST include: id, requirement, testScenario, complexity, rationale.
  Requirements: ${sourceText}`;

  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: GEMINI_TEXT_MODEL,
    contents: [{ parts: [{ text: prompt }] }],
    config: { 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            requirement: { type: Type.STRING },
            testScenario: { type: Type.STRING },
            complexity: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
            rationale: { type: Type.STRING }
          },
          required: ['id', 'requirement', 'testScenario', 'complexity', 'rationale']
        }
      }
    }
  }));
  const result = parseJsonFromText<ExpectedScenario[]>(response.text);
  return (Array.isArray(result) ? result : []).map(s => ({
    ...s,
    testScenario: s.testScenario || "Scenario analysis complete."
  }));
};

export const generateTestCases = async (
  source: RequirementSource, 
  nodes: RequirementNode[],
  totalCount: number | 'auto',
  onProgress?: (current: number) => void
): Promise<{ main: TestCase[], proposed: TestCase[] }> => {
  const ai = getAI();
  const mainPrompt = `GENERATE STRICT GROUNDED TEST CASES by traversing these Requirement Nodes: ${JSON.stringify(nodes)}.
    Every test case MUST map to at least one Node ID in the "nodesCovered" field.`;

  const mainResponse = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: GEMINI_TEXT_MODEL,
    contents: [{ parts: [{ text: mainPrompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            testBasis: { type: Type.STRING },
            testCondition: { type: Type.STRING },
            preconditions: { type: Type.STRING },
            steps: { type: Type.STRING },
            testData: { type: Type.STRING },
            expectedResult: { type: Type.STRING },
            testType: { type: Type.STRING },
            priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
            nodesCovered: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['id', 'title', 'testBasis', 'testCondition', 'preconditions', 'steps', 'testData', 'expectedResult', 'testType', 'priority', 'nodesCovered']
        }
      }
    }
  }));
  
  const rawMain = parseJsonFromText<TestCase[]>(mainResponse.text);
  const main = (Array.isArray(rawMain) ? rawMain : []).map(tc => ({
    ...tc,
    id: tc.id || `TC-${Math.random().toString(36).substr(2, 9)}`,
    nodesCovered: Array.isArray(tc.nodesCovered) ? tc.nodesCovered : []
  }));

  const proposedPrompt = `Based on the requirement graph ${JSON.stringify(nodes)}, identify 5 "Hallucination Edge Gaps". Missing logic gaps only.`;

  const proposedResponse = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: GEMINI_TEXT_MODEL,
    contents: [{ parts: [{ text: proposedPrompt }] }],
    config: {
      responseMimeType: "application/json"
    }
  }));
  
  const rawProposed = parseJsonFromText<TestCase[]>(proposedResponse.text);
  const proposed = (Array.isArray(rawProposed) ? rawProposed : []).map(tc => ({ 
    ...tc, 
    id: tc.id || `H-TC-${Math.random().toString(36).substr(2, 9)}`,
    isProposed: true, 
    nodesCovered: Array.isArray(tc.nodesCovered) ? tc.nodesCovered : []
  }));

  if (onProgress) onProgress(main.length);
  return { main, proposed };
};

export const analyzeTestSuite = async (source: RequirementSource, testCases: TestCase[]): Promise<AnalysisData> => {
  const ai = getAI();
  const sourceText = source.type === 'text' ? source.content : 'Requirement file detected.';
  
  const testCaseIds = testCases.map(tc => tc.id);

  const prompt = `As a Senior QA Strategist using Neural Agent Model, perform a comprehensive statistical analysis of the generated test suite.
  
  Original Requirements: ${sourceText.substring(0, 5000)}
  Generated Test Suite IDs: ${JSON.stringify(testCaseIds)}
  
  YOUR GOAL IS TO EXPLAIN RISKS IN PLAIN, KNOWLEDGEABLE LANGUAGE FOR A PROJECT MANAGER.
  Example: Instead of "Memory overflow", say "System Stability: Large data inputs might slow down the system for users."
  
  CALCULATE AND RETURN:
  1. Summary: Overview of suite quality.
  2. Risk Areas: Top 3 logical zones. Use "KNOWLEDGEABLE" language that explains the IMPACT to the user.
  3. Coverage Metrics: REALISTIC PERCENTAGE estimates (0-100).
  4. UX Predictions: Impact of the current logic on user friction.
  5. Hallucination Metrics: Integrity score (0-100).
  6. Smoke/Sanity Selection: Select exactly 6 valid IDs from the provided "Generated Test Suite IDs" list for "smokeTestIds" and "sanityTestIds". 
  DO NOT INVENT NEW IDs. ONLY USE THE PROVIDED IDs.`;

  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: GEMINI_TEXT_MODEL,
    contents: [{ parts: [{ text: prompt }] }],
    config: { 
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA,
      systemInstruction: "You are a professional QA Auditor powered by Neural Agent Model. Your descriptions must be clear, actionable, and free of overly technical jargon. You must exclusively use existing test IDs for smoke/sanity clusters."
    }
  }));
  return parseJsonFromText<AnalysisData>(response.text);
};

export const refineTestCase = async (testCase: TestCase, source: RequirementSource): Promise<TestCase> => {
  const ai = getAI();
  const sourceText = source.type === 'text' ? source.content : 'Requirement context provided.';
  const prompt = `Refine this test case: ${JSON.stringify(testCase)}\nContext: ${sourceText}`;

  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: GEMINI_TEXT_MODEL,
    contents: [{ parts: [{ text: prompt }] }],
    config: { responseMimeType: "application/json" }
  }));
  const refined = parseJsonFromText<TestCase>(response.text);
  return { ...testCase, ...refined };
};

export const generateTestPlan = async (source: RequirementSource): Promise<string> => {
  const ai = getAI();
  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: [{ parts: [{ text: "Generate high-level ISTQB Test Plan based on requirements using Neural Agent Model." }] }]
  }));
  return response.text || "Failed to generate Test Plan.";
};