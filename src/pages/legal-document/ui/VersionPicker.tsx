import { DropdownMenu, DropdownMenuItem, Host, Text } from '@expo/ui/jetpack-compose';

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
      <DropdownMenu>
        <DropdownMenu.Trigger>
          <Text>{formatVersionDate(selectedVersionDate)}</Text>
        </DropdownMenu.Trigger>
        <DropdownMenu.Items>
          {versions.map((v) => (
            <DropdownMenuItem
              key={v.versionDate}
              onClick={() => {
                onVersionChange(v.versionDate);
              }}
            >
              <DropdownMenuItem.Text>{formatVersionDate(v.versionDate)}</DropdownMenuItem.Text>
            </DropdownMenuItem>
          ))}
        </DropdownMenu.Items>
      </DropdownMenu>
    </Host>
  );
}
