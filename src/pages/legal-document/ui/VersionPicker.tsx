import { Picker } from '@expo/ui/jetpack-compose';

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
  const selectedIndex = versions.findIndex((v) => v.versionDate === selectedVersionDate);
  const options = versions.map((v) => formatVersionDate(v.versionDate));

  return (
    <Picker
      options={options}
      selectedIndex={selectedIndex >= 0 ? selectedIndex : 0}
      onOptionSelected={(event) => {
        const version = versions[event.nativeEvent.index];
        if (version) {
          onVersionChange(version.versionDate);
        }
      }}
      variant="segmented"
    />
  );
}
