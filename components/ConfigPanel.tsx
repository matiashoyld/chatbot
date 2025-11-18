'use client';

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

interface ConfigPanelProps {
  temperature: number;
  onTemperatureChange: (value: number) => void;
  maxTokens: number;
  onMaxTokensChange: (value: number) => void;
  topP: number;
  onTopPChange: (value: number) => void;
  logprobs: number;
  onLogprobsChange: (value: number) => void;
  maxLogprobs: number;
}

export function ConfigPanel({
  temperature,
  onTemperatureChange,
  maxTokens,
  onMaxTokensChange,
  topP,
  onTopPChange,
  logprobs,
  onLogprobsChange,
  maxLogprobs,
}: ConfigPanelProps) {
  return (
    <div className="space-y-6 rounded-lg border p-4">
      <h3 className="font-semibold">Configuration</h3>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="temperature">Temperature</Label>
          <span className="text-sm text-muted-foreground">{temperature.toFixed(2)}</span>
        </div>
        <Slider
          id="temperature"
          min={0}
          max={2}
          step={0.1}
          value={[temperature]}
          onValueChange={(values) => onTemperatureChange(values[0])}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="maxTokens">Max Tokens</Label>
          <span className="text-sm text-muted-foreground">{maxTokens}</span>
        </div>
        <Slider
          id="maxTokens"
          min={10}
          max={500}
          step={10}
          value={[maxTokens]}
          onValueChange={(values) => onMaxTokensChange(values[0])}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="topP">Top-p</Label>
          <span className="text-sm text-muted-foreground">{topP.toFixed(2)}</span>
        </div>
        <Slider
          id="topP"
          min={0}
          max={1}
          step={0.05}
          value={[topP]}
          onValueChange={(values) => onTopPChange(values[0])}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="logprobs">Logprobs (alternatives)</Label>
          <span className="text-sm text-muted-foreground">{logprobs}</span>
        </div>
        <Slider
          id="logprobs"
          min={1}
          max={maxLogprobs}
          step={1}
          value={[logprobs]}
          onValueChange={(values) => onLogprobsChange(values[0])}
        />
        <p className="text-xs text-muted-foreground">
          Number of alternative tokens to show (max {maxLogprobs} for this model)
        </p>
      </div>
    </div>
  );
}
