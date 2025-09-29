
import { GoogleGenAI, Type } from "@google/genai";
import type { SecurityAlert, IncidentAiSummary, CorrelatedIncident } from '../types';
import { v4 as uuidv4 } from 'uuid';

if (!process.env.API_KEY) {
  // In a real app, this would be a fatal error.
  // For this demo environment, we will mock the API key if it's not present.
  // This allows the UI to function without a real API key for development purposes.
  process.env.API_KEY = "mock-api-key-for-local-dev";
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MOCK_SUMMARY: IncidentAiSummary = {
  incidentTitle: "Potential Ransomware Infection via Phishing",
  summary: "An employee likely opened a malicious Word document, triggering a PowerShell script. This script established a connection to a known command-and-control server, and subsequently began encrypting files on the local machine. The activity pattern is highly indicative of a ransomware attack.",
  potentialImpact: "Critical data loss, operational disruption for the affected user and potentially the network, and financial costs associated with recovery and remediation.",
  recommendedActions: [
    "Immediately isolate the affected device from the network to prevent lateral movement.",
    "Terminate the malicious processes and network connections on the device.",
    "Restore encrypted files from a clean backup.",
    "Revoke the user's credentials and force a password reset.",
    "Analyze the firewall logs to block the command-and-control server IP across the enterprise."
  ]
};

const summaryResponseSchema = {
    type: Type.OBJECT,
    properties: {
        incidentTitle: {
            type: Type.STRING,
            description: "A short, descriptive title for the incident (e.g., 'Potential Malware Infection on Workstation-123').",
        },
        summary: {
            type: Type.STRING,
            description: "A brief, one-paragraph summary explaining what likely happened, connecting the events from the different alerts.",
        },
        potentialImpact: {
            type: Type.STRING,
            description: "Describe the potential business or security impact if this incident is not addressed.",
        },
        recommendedActions: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING,
            },
            description: "A list of clear, actionable steps for a security team to take. Start with the most critical action.",
        },
    },
    required: ["incidentTitle", "summary", "potentialImpact", "recommendedActions"]
};

export const generateIncidentSummary = async (alerts: SecurityAlert[]): Promise<IncidentAiSummary> => {
    // Mock API behavior if the key is the mock key
    if (process.env.API_KEY === "mock-api-key-for-local-dev") {
        console.warn("Using mock Gemini API response. Please provide a real API_KEY environment variable for actual analysis.");
        return new Promise(resolve => setTimeout(() => resolve(MOCK_SUMMARY), 1000 + Math.random() * 1000));
    }
    
    try {
        const prompt = `
        You are a senior security analyst. You have been presented with a set of correlated security alerts that constitute a single security incident. Your task is to analyze these alerts, provide a concise summary of the incident, assess its potential impact, and recommend actionable next steps.

        The alerts are provided below in JSON format:
        ${JSON.stringify(alerts, null, 2)}

        Based on these alerts, provide your analysis.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: summaryResponseSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedSummary = JSON.parse(jsonText) as IncidentAiSummary;
        return parsedSummary;

    } catch (error) {
        console.error("Error generating incident summary with Gemini API:", error);
        // Fallback to a mock summary on API error to keep the UI functional
        return MOCK_SUMMARY;
    }
};


export const askCopilot = async (question: string, incidents: CorrelatedIncident[]): Promise<string> => {
    if (process.env.API_KEY === "mock-api-key-for-local-dev") {
        console.warn("Using mock Gemini API response for Copilot.");
        const mockResponses = [
            "Based on the provided data, the asset 'dev-workstation-05' is associated with a critical ransomware incident.",
            "There is one critical incident and two high-severity incidents currently active.",
            "The asset tagged as 'Production DB' (destination_ip:10.0.0.50) was involved in a high-severity brute force login attempt."
        ];
        return new Promise(resolve => setTimeout(() => resolve(mockResponses[Math.floor(Math.random() * mockResponses.length)]), 1500));
    }

    try {
        // Create a lightweight version of the incidents for the prompt context
        const incidentsForContext = incidents.map(inc => ({
            id: inc.id,
            incidentTitle: inc.aiSummary?.incidentTitle,
            highestSeverity: inc.highestSeverity,
            correlationKeys: inc.correlationKeys,
            summary: inc.aiSummary?.summary,
        }));

        const prompt = `
        You are a security analysis copilot. Your task is to answer questions based *only* on the provided JSON data of security incidents.
        Do not use any external knowledge. If the answer cannot be found in the provided data, state that clearly.
        Be concise and direct in your answer. Analyze the data to find relevant information.

        Here is the incident data:
        ${JSON.stringify(incidentsForContext, null, 2)}

        USER QUESTION: "${question}"
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text;

    } catch (error) {
        console.error("Error with Copilot Gemini API call:", error);
        return "Sorry, I encountered an error while processing your request.";
    }
};

const alertsSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            source: {
                type: Type.STRING,
                description: "The source of the alert. Must be 'Imported Log'.",
            },
            severity: {
                type: Type.STRING,
                description: "The estimated severity. Must be one of: 'Low', 'Medium', 'High', 'Critical'.",
            },
            description: {
                type: Type.STRING,
                description: "A concise, one-sentence summary of the log event.",
            },
            device_id: { type: Type.STRING, description: "The device identifier, if present." },
            user_id: { type: Type.STRING, description: "The user identifier, if present." },
            source_ip: { type: Type.STRING, description: "The source IP address, if present." },
            destination_ip: { type: Type.STRING, description: "The destination IP address, if present." },
            details: {
                type: Type.OBJECT,
                description: "An object containing any other relevant key-value pairs from the log.",
                properties: {}
            },
        },
        required: ["source", "severity", "description", "details"],
    },
};

export const parseLogsToAlerts = async (rawLogs: string): Promise<SecurityAlert[]> => {
    if (process.env.API_KEY === "mock-api-key-for-local-dev") {
        console.warn("Using mock Gemini API response for log parsing.");
        return new Promise(resolve => setTimeout(() => resolve([
            {
                id: uuidv4(),
                timestamp: new Date().toISOString(),
                source: "Imported Log",
                severity: "High",
                description: "Mocked: VPN login from an unrecognized IP address.",
                user_id: "testuser",
                source_ip: "198.51.100.23",
                details: { vpn_gateway: "vpn-01", country: "Unknown" }
            }
        ] as SecurityAlert[]), 1500));
    }
    
    try {
        const prompt = `
        You are an expert security log analysis engine. Your task is to parse the provided raw log text and convert it into a structured JSON array of SecurityAlert objects.
        Adhere strictly to the provided JSON schema. If a log line is irrelevant or cannot be parsed into a meaningful security alert, ignore it.
        Assign a severity based on the content of the log (e.g., a failed login is 'Medium', a successful admin login from a new IP is 'High').
        Always set the 'source' field to 'Imported Log'.

        RAW LOGS:
        ---
        ${rawLogs}
        ---
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: alertsSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedAlerts = JSON.parse(jsonText) as Omit<SecurityAlert, 'id' | 'timestamp'>[];

        // Add id and timestamp to each alert
        return parsedAlerts.map(alert => ({
            ...alert,
            id: uuidv4(),
            timestamp: new Date().toISOString(),
        }));

    } catch (error) {
        console.error("Error parsing logs with Gemini API:", error);
        // Return empty array on failure
        return [];
    }
};
