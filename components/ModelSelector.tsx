'use client';

import { ProviderId } from '@/lib/types';
import { getModelsByProvider } from '@/lib/models/model-catalog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface ModelSelectorProps {
  provider: ProviderId;
  value: string;
  onChange: (value: string) => void;
}

export function ModelSelector({ provider, value, onChange }: ModelSelectorProps) {
  const models = getModelsByProvider(provider);

  return (
    <div className="space-y-2">
      <Label htmlFor="model">Model</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="model">
          <SelectValue placeholder="Select a model" />
        </SelectTrigger>
        <SelectContent>
          {models.map((model) => (
            <SelectItem key={model.id} value={model.id}>
              {model.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
