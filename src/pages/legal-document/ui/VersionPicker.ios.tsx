import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';

import { type LegalDocumentVersion } from '@/entities/legal-document';

interface VersionPickerProps {
  versions: LegalDocumentVersion[];
  selectedVersionDate: string;
  onVersionChange: (versionDate: string) => void;
}

function formatVersionDate(dateStr: string): string {
  return dateStr.replace(/-/g, '.');
}

export function VersionPicker({
  versions,
  selectedVersionDate,
  onVersionChange,
}: VersionPickerProps) {
  return (
    <Host matchContents>
      <Picker
        selection={selectedVersionDate}
        onSelectionChange={(selection) => {
          if (selection) {
            onVersionChange(selection as string);
          }
        }}
        modifiers={[pickerStyle('menu')]}
      >
        {versions.map((v) => (
          <Text key={v.versionDate} modifiers={[tag(v.versionDate)]}>
            {formatVersionDate(v.versionDate)}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}
