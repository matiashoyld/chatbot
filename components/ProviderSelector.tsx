'use client';

import { ProviderId } from '@/lib/types';
import { PROVIDER_CATALOG } from '@/lib/models/model-catalog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface ProviderSelectorProps {
  value: ProviderId;
  onChange: (value: ProviderId) => void;
}

export function ProviderSelector({ value, onChange }: ProviderSelectorProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="provider">Provider</Label>
      <Select value={value} onValueChange={(v) => onChange(v as ProviderId)}>
        <SelectTrigger id="provider">
          <SelectValue placeholder="Select a provider" />
        </SelectTrigger>
        <SelectContent>
          {PROVIDER_CATALOG.map((provider) => (
            <SelectItem key={provider.id} value={provider.id}>
              {provider.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
