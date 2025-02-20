
import { useState } from "react";
import { Card } from "./card";
import { Label } from "./label";
import { Input } from "./input";
import { Button } from "./button";

export interface PatternRule {
  pattern: string;
  description: string;
}

export function PasswordPattern() {
  const [pattern, setPattern] = useState("");
  const [lengthDistribution, setLengthDistribution] = useState<Record<number, number>>({});

  const analyzePattern = () => {
    const lengths = pattern.split(",").map(p => p.trim().length);
    const distribution = lengths.reduce((acc, len) => {
      acc[len] = (acc[len] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);
    setLengthDistribution(distribution);
  };

  return (
    <Card className="p-4 bg-black/20">
      <div className="space-y-4">
        <div>
          <Label>Custom Pattern (comma-separated)</Label>
          <div className="flex gap-2">
            <Input 
              value={pattern} 
              onChange={(e) => setPattern(e.target.value)}
              placeholder="[A-Z]{2}[0-9]{4}, [a-z]{3}[!@#]{1}"
              className="flex-1"
            />
            <Button onClick={analyzePattern}>Analyze</Button>
          </div>
        </div>
        
        {Object.keys(lengthDistribution).length > 0 && (
          <div className="space-y-2">
            <Label>Length Distribution</Label>
            <div className="grid gap-2">
              {Object.entries(lengthDistribution).map(([length, count]) => (
                <div key={length} className="flex items-center gap-2">
                  <span className="w-20">Length {length}:</span>
                  <div 
                    className="h-4 bg-primary/50 rounded"
                    style={{ width: `${(count / Math.max(...Object.values(lengthDistribution))) * 100}%` }}
                  />
                  <span className="text-sm">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
