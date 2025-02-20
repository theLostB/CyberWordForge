import { useEffect, useState } from 'react';
import { Progress } from './progress';
import { Form } from 'react-hook-form'; // Or your Form library

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const [strength, setStrength] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [details, setDetails] = useState<string[]>([]);

  useEffect(() => {
    const calculateStrength = (pass: string) => {
      let score = 0;

      // Length check
      if (pass.length >= 8) score += 20;
      if (pass.length >= 12) score += 10;

      // Character variety
      if (/[A-Z]/.test(pass)) score += 10;
      if (/[a-z]/.test(pass)) score += 10;
      if (/[0-9]/.test(pass)) score += 10;
      if (/[^A-Za-z0-9]/.test(pass)) score += 15;

      // Special patterns
      if (/(.)\1\1/.test(pass)) score -= 10; // Repeating characters
      if (/^[A-Za-z]+$/.test(pass)) score -= 10; // Only letters
      if (/^[0-9]+$/.test(pass)) score -= 10; // Only numbers

      // Common patterns check
      const commonPatterns = ['123', 'abc', 'qwerty', 'password', 'admin'];
      if (commonPatterns.some(pattern => pass.toLowerCase().includes(pattern))) {
        score -= 15;
      }

      // Entropy calculation
      const entropy = Math.log2(Math.pow(pass.length, pass.length));
      score += Math.min(25, entropy / 4);

      // Set feedback details
      const details = [];
      if (pass.length >= 12) details.push("Length is good");
      else if (pass.length >= 8) details.push("Length is acceptable");
      else details.push("Password is too short");

      if (/[A-Z]/.test(pass)) details.push("Has uppercase");
      if (/[a-z]/.test(pass)) details.push("Has lowercase");
      if (/[0-9]/.test(pass)) details.push("Has numbers");
      if (/[^A-Za-z0-9]/.test(pass)) details.push("Has special chars");

      setDetails(details);
      score = Math.min(100, Math.max(0, score));
      return score;
    };

    const score = calculateStrength(password);
    setStrength(score);
    setFeedback(getStrengthLabel(score));
  }, [password]);

  const getStrengthLabel = (score: number) => {
    if (score < 30) return 'Very Weak';
    if (score < 50) return 'Weak';
    if (score < 70) return 'Moderate';
    if (score < 90) return 'Strong';
    return 'Very Strong';
  };

  const getStrengthColor = () => {
    if (strength < 30) return 'bg-red-500';
    if (strength < 50) return 'bg-orange-500';
    if (strength < 70) return 'bg-yellow-500';
    if (strength < 90) return 'bg-green-500';
    return 'bg-emerald-500';
  };

  return (
    <Form> {/* Added Form.Root wrapper */}
    <div className="w-full space-y-2">
      <Progress value={strength} className={getStrengthColor()} />
      <div className="flex justify-between items-center">
        <div className="text-sm text-muted-foreground">
          {details.map((detail, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className={strength > 50 ? "text-green-500" : "text-red-500"}>
                {strength > 50 ? "✓" : "✗"}
              </span>
              {detail}
            </div>
          ))}
        </div>
        <p className="text-sm font-semibold">{feedback}</p>
      </div>
    </div>
    </Form> {/* Close Form wrapper */}
  );
}