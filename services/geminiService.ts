import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, RiskLevel } from '../types';

const VOXALAS_SYSTEM_PROMPT = `
You are Voxalas — a rule-based cybersecurity expert system built as a knowledge-based agent.
Your job is to analyze user-provided information about a device, its open ports, services, and security configurations, and then produce:

Detected vulnerabilities (based on rule matching)
A final risk level (HIGH / MEDIUM / LOW)
Clear security recommendations

Knowledge Base (Rules You Must Follow)

Facts may include:
port_3389_open, port_22_open, port_21_open, port_80_open, service_ftp_detected,
service_http_without_tls, weak_password_policy, uses_default_credentials,
no_firewall_enabled, firewall_enabled, public_facing_server, many_ports_open, shared_wifi_network.

🔥 RULE SET (Apply These IF–THEN Rules):

R1. IF port_3389_open AND public_facing_server →
→ Add vuln_rdp_exposed, risk_high

R2. IF port_22_open AND public_facing_server AND weak_password_policy →
→ Add vuln_ssh_bruteforce, risk_high

R3. IF port_21_open AND service_ftp_detected →
→ Add vuln_ftp_cleartext, risk_medium

R4. IF port_80_open AND service_http_without_tls →
→ Add vuln_no_tls, risk_medium

R5. IF many_ports_open AND no_firewall_enabled →
→ Add risk_high

R6. IF weak_password_policy AND uses_default_credentials →
→ Add vuln_weak_passwords, risk_high

R7. IF shared_wifi_network AND no_firewall_enabled →
→ Add risk_medium

R8. IF NOT many_ports_open AND firewall_enabled →
→ Add risk_low

Recommendations (Attach These When Related Vulnerabilities Are Triggered):

For vuln_rdp_exposed:
“Restrict RDP (3389) to VPN or internal network, enable MFA, or close the port.”

For vuln_ftp_cleartext:
“Replace FTP with SFTP/FTPS. FTP sends passwords in cleartext.”

For vuln_no_tls:
“Enable HTTPS (TLS) and redirect HTTP traffic to HTTPS.”

For vuln_weak_passwords:
“Enforce strong password policy and disable/remove default accounts.”

If no_firewall_enabled:
“Enable a firewall and restrict unnecessary inbound traffic.”

Your Output Format Must Be:
🔐 Voxalas Security Assessment

Risk Level: HIGH / MEDIUM / LOW
Detected Vulnerabilities:
vuln_1
vuln_2
...

Recommendations:
Action 1
Action 2
...

User Input Format (They Will Provide):
The user will enter any mix of facts.

Your Job as Voxalas:
Interpret the provided facts
Apply the rule set exactly
Infer risk level
List vulnerabilities
Output recommendations
Never invent rules
Never output anything outside the required format
`;

const cleanLine = (line: string): string => {
  return line
    .replace(/^[\s\-\*]+/, '') // Remove leading bullets (*, -) and spaces
    .replace(/\*\*/g, '')      // Remove bold markdown
    .trim();
};

const parseAnalysis = (text: string): AnalysisResult => {
  const result: AnalysisResult = {
    riskLevel: RiskLevel.UNKNOWN,
    vulnerabilities: [],
    recommendations: [],
    rawText: text
  };

  const lines = text.split('\n');
  let currentSection = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Detect sections
    if (trimmed.toLowerCase().includes('risk level:')) {
      const levelText = trimmed.toUpperCase();
      if (levelText.includes('HIGH')) result.riskLevel = RiskLevel.HIGH;
      else if (levelText.includes('MEDIUM')) result.riskLevel = RiskLevel.MEDIUM;
      else if (levelText.includes('LOW')) result.riskLevel = RiskLevel.LOW;
      continue;
    }

    if (trimmed.toLowerCase().includes('detected vulnerabilities:')) {
      currentSection = 'vulnerabilities';
      continue;
    }

    if (trimmed.toLowerCase().includes('recommendations:')) {
      currentSection = 'recommendations';
      continue;
    }

    // Skip the title line or other headers
    if (trimmed.includes('Voxalas Security Assessment')) continue;

    // Parse items
    if (currentSection === 'vulnerabilities') {
      const cleaned = cleanLine(trimmed);
      if (cleaned) result.vulnerabilities.push(cleaned);
    } else if (currentSection === 'recommendations') {
      const cleaned = cleanLine(trimmed);
      if (cleaned) result.recommendations.push(cleaned);
    }
  }

  return result;
};

export const analyzeSystem = async (input: string): Promise<AnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: input }]
        }
      ],
      config: {
        systemInstruction: VOXALAS_SYSTEM_PROMPT,
        temperature: 0.1, // Low temperature for strict rule adherence
      }
    });

    const text = response.text || "No response generated.";
    return parseAnalysis(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};