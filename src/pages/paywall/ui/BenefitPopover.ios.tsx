import { Button, Host, Image, Popover, Text, VStack } from '@expo/ui/swift-ui';
import { padding } from '@expo/ui/swift-ui/modifiers';
import { useState } from 'react';

import { useSemanticColor } from '@/shared/config';

interface BenefitPopoverProps {
  content: string;
}

export function BenefitPopover({ content }: BenefitPopoverProps) {
  const [isPresented, setIsPresented] = useState(false);
  const colors = useSemanticColor();

  return (
    <Host matchContents>
      <Popover isPresented={isPresented} onIsPresentedChange={setIsPresented}>
        <Popover.Trigger>
          <Button onPress={() => setIsPresented(true)}>
            <Image systemName="info.circle" size={18} color={colors.text.secondary} />
          </Button>
        </Popover.Trigger>
        <Popover.Content>
          <VStack modifiers={[padding({ all: 12 })]}>
            <Text>{content}</Text>
          </VStack>
        </Popover.Content>
      </Popover>
    </Host>
  );
}
